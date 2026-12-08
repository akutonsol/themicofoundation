import { NextResponse } from 'next/server'
import { getLiveFeed } from '@/lib/liveFeed'

// Public, read-only. Cached at the CDN for 15s so polling visitors cost at most
// a handful of Sanity reads per minute regardless of traffic.
export async function GET(request) {
  const params = new URL(request.url).searchParams
  const safe = v => (/^[A-Za-z0-9._-]{1,96}$/.test(v || '') ? v : undefined)
  const projectId = safe(params.get('project'))
  const projectSlug = projectId ? undefined : safe(params.get('slug'))
  try {
    const feed = await getLiveFeed({ projectId, projectSlug })
    return NextResponse.json(feed, {
      headers: { 'Cache-Control': 'public, s-maxage=15, stale-while-revalidate=30' },
    })
  } catch (err) {
    console.error('[live-feed]', err.message)
    return NextResponse.json({ items: [], today: 0 }, { status: 200, headers: { 'Cache-Control': 'public, s-maxage=5' } })
  }
}
