import { NextResponse } from 'next/server'
import { runHealthChecks, getBaseUrl } from '@/lib/health'
import { hasControlCenterAccess } from '@/lib/controlCenterAuth'
import { limiter } from '@/lib/controlCenterLimit'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

// Live health check — runs the suite and returns JSON (no persistence).
export async function GET(request) {
  if (limiter.blocked(request)) {
    return NextResponse.json({ error: 'Too many attempts. Try again in a few minutes.' }, { status: 429 })
  }
  const key = request.headers.get('x-controlcenter-key')
  if (!hasControlCenterAccess(key)) {
    if (key) limiter.fail(request)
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
