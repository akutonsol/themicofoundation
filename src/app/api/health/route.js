import { NextResponse } from 'next/server'
import { runHealthChecks, getBaseUrl } from '@/lib/health'
import { hasControlCenterAccess } from '@/lib/controlCenterAuth'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

// Live health check — runs the suite and returns JSON (no persistence).
export async function GET(request) {
  if (!hasControlCenterAccess(request.headers.get('x-controlcenter-key'))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const baseUrl = getBaseUrl(request)
  try {
    const result = await runHealthChecks({ baseUrl, source: 'manual' })
    return NextResponse.json(result, { status: 200 })
  } catch (err) {
    return NextResponse.json(
      { status: 'down', error: err.message, runAt: new Date().toISOString(), checks: [] },
      { status: 500 }
    )
  }
}
