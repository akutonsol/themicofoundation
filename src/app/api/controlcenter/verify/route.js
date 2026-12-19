import { NextResponse } from 'next/server'
import { hasControlCenterAccess } from '@/lib/controlCenterAuth'
import { limiter } from '@/lib/controlCenterLimit'

export const dynamic = 'force-dynamic'

// Gate for the /controlcenter console.
export async function POST(request) {
  if (limiter.blocked(request)) {
    return NextResponse.json({ ok: false, error: 'Too many attempts. Try again in a few minutes.' }, { status: 429 })
  }
  let passcode = ''
  try { ({ passcode } = await request.json()) } catch { /* ignore */ }
  const configured = !!process.env.CONTROLCENTER_KEY
  if (hasControlCenterAccess(passcode)) {
    limiter.clear(request)
    return NextResponse.json({ ok: true, unprotected: !configured })
  }
  // The page sends an empty passcode on load to see whether a passcode is needed; that is not a guess.
  if (passcode) limiter.fail(request)
  return NextResponse.json({ ok: false, notConfigured: !configured }, { status: 401 })
}
