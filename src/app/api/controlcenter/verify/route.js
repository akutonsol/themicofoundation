import { NextResponse } from 'next/server'
import { hasControlCenterAccess } from '@/lib/controlCenterAuth'

export const dynamic = 'force-dynamic'

// Gate for the /controlcenter console.
export async function POST(request) {
  let passcode = ''
  try { ({ passcode } = await request.json()) } catch { /* ignore */ }
  const configured = !!process.env.CONTROLCENTER_KEY
  if (hasControlCenterAccess(passcode)) {
    return NextResponse.json({ ok: true, unprotected: !configured })
  }
  return NextResponse.json({ ok: false, notConfigured: !configured }, { status: 401 })
}
