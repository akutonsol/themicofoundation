// Server-only: access to the Mucfa upload page (/mucfa).
//
// Mucfa staff never get a CMS account. They sign in on /mucfa with the password
// in MUCFA_UPLOAD_PASSWORD and receive a signed, HttpOnly session cookie. The
// upload API only accepts requests carrying a valid cookie, and only ever writes
// Mucfa donation records. With no password set, the page stays locked.

import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const COOKIE = 'mucfa_session'
const SESSION_SECONDS = 8 * 60 * 60

const digest = (value) => createHash('sha256').update(String(value ?? '')).digest()

function password() {
  return process.env.MUCFA_UPLOAD_PASSWORD || ''
}

export const isConfigured = () => password().length >= 8

// The signing key includes the password, so changing the password signs everyone out.
function signingKey() {
  const secret = process.env.RECEIPT_SECRET || process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN
  if (!secret || !isConfigured()) return null
  return createHash('sha256').update(`mucfa|${secret}|${password()}`).digest()
}

export function passwordMatches(given) {
  if (!isConfigured()) return false
  return timingSafeEqual(digest(given), digest(password()))
}

export function newSessionValue() {
  const key = signingKey()
  if (!key) return null
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS
  const sig = createHmac('sha256', key).update(`mucfa:${exp}`).digest('hex')
  return `${exp}.${sig}`
}

export function sessionIsValid(value) {
  const key = signingKey()
  if (!key || typeof value !== 'string') return false
  const [expText, sig] = value.split('.')
  const exp = Number(expText)
  if (!Number.isInteger(exp) || exp < Math.floor(Date.now() / 1000)) return false
  const expected = Buffer.from(createHmac('sha256', key).update(`mucfa:${exp}`).digest('hex'))
  const given = Buffer.from(String(sig || ''))
  return given.length === expected.length && timingSafeEqual(given, expected)
}

export function hasSession(request) {
  return sessionIsValid(request.cookies.get(COOKIE)?.value)
}

export const cookieOptions = (maxAge = SESSION_SECONDS) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/',
  maxAge,
})

// Requests must come from this site's own pages (blocks other sites posting here).
export function sameOrigin(request) {
  const origin = request.headers.get('origin')
  if (!origin) return true
  try {
    return new URL(origin).host === request.headers.get('host')
  } catch {
    return false
  }
}

// Slows down password guessing: 8 wrong tries per address per 15 minutes.
// Kept in memory, so it is per server instance; Vercel BotID also screens the form.
const failures = new Map()
const WINDOW_MS = 15 * 60 * 1000
const MAX_FAILURES = 8

const clientIp = (request) =>
  (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown'

export function tooManyFailures(request) {
  const entry = failures.get(clientIp(request))
  if (!entry) return false
  if (Date.now() - entry.first > WINDOW_MS) {
    failures.delete(clientIp(request))
    return false
  }
  return entry.count >= MAX_FAILURES
}

export function recordFailure(request) {
  const ip = clientIp(request)
  const entry = failures.get(ip)
  if (!entry || Date.now() - entry.first > WINDOW_MS) failures.set(ip, { count: 1, first: Date.now() })
  else entry.count += 1
  if (failures.size > 5000) failures.clear()
}

export function clearFailures(request) {
  failures.delete(clientIp(request))
}
