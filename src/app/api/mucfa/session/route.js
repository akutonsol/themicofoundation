import { NextResponse } from 'next/server'
import { blockBots } from '@/lib/blockBots'
import {
  COOKIE, cookieOptions, isConfigured, passwordMatches, newSessionValue, hasSession,
  sameOrigin, tooManyFailures, recordFailure, clearFailures,
} from '@/lib/mucfaAuth'

export const dynamic = 'force-dynamic'

const noStore = { 'Cache-Control': 'no-store' }

// Is the visitor signed in?
export async function GET(request) {
  return NextResponse.json({ signedIn: hasSession(request), configured: isConfigured() }, { headers: noStore })
}

// Sign in with the Mucfa upload password.
export async function POST(request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Not allowed.' }, { status: 403, headers: noStore })
  const blocked = await blockBots({ strict: true })
  if (blocked) return blocked

  if (!isConfigured()) {
    return NextResponse.json({ error: 'The upload page has not been set up yet. Please contact The Mico Foundation.' }, { status: 503, headers: noStore })
  }
  if (tooManyFailures(request)) {
    return NextResponse.json({ error: 'Too many attempts. Please wait 15 minutes and try again.' }, { status: 429, headers: noStore })
  }

  let given = ''
  try { ({ password: given } = await request.json()) } catch { /* empty body */ }

  if (!passwordMatches(String(given || '').slice(0, 200))) {
    recordFailure(request)
    await new Promise((r) => setTimeout(r, 800))
    return NextResponse.json({ error: 'That password is not correct.' }, { status: 401, headers: noStore })
  }

  clearFailures(request)
  const res = NextResponse.json({ signedIn: true }, { headers: noStore })
  res.cookies.set(COOKIE, newSessionValue(), cookieOptions())
  return res
}

// Sign out.
export async function DELETE(request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Not allowed.' }, { status: 403, headers: noStore })
  const res = NextResponse.json({ signedIn: false }, { headers: noStore })
  res.cookies.set(COOKIE, '', cookieOptions(0))
  return res
}
