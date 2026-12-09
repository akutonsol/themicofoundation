import { createHash, timingSafeEqual } from 'node:crypto'

const digest = value => createHash('sha256').update(String(value || '')).digest()

export function secretMatches(given, secret) {
  return timingSafeEqual(digest(given), digest(secret))
}

// With no CONTROLCENTER_KEY set, the live site stays locked; only local
// development is open.
export function hasControlCenterAccess(passcode) {
  const key = process.env.CONTROLCENTER_KEY
  if (!key) return process.env.NODE_ENV !== 'production'
  return secretMatches(passcode, key)
}
