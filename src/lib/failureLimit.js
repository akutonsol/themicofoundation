// Slows down passcode guessing: after too many wrong tries from one address, further tries are
// refused for the rest of the window. Kept in memory, so the count is per server instance and
// resets on a new deployment; it is a brake, not a lock. Vercel's firewall is the stronger layer.
const WINDOW_MS = 15 * 60 * 1000
const MAX_FAILURES = 8

export function createFailureLimiter({ max = MAX_FAILURES, windowMs = WINDOW_MS } = {}) {
  const failures = new Map()
  const ipOf = (request) =>
    (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown'

  return {
    blocked(request) {
      const ip = ipOf(request)
      const entry = failures.get(ip)
      if (!entry) return false
      if (Date.now() - entry.first > windowMs) { failures.delete(ip); return false }
      return entry.count >= max
    },
    fail(request) {
      const ip = ipOf(request)
      const entry = failures.get(ip)
      if (!entry || Date.now() - entry.first > windowMs) failures.set(ip, { count: 1, first: Date.now() })
      else entry.count += 1
      if (failures.size > 5000) failures.clear()
    },
    clear(request) { failures.delete(ipOf(request)) },
  }
}
