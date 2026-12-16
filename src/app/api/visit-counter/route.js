import { createClient } from '@sanity/client'
import { NextResponse } from 'next/server'
import { blockBots } from '@/lib/blockBots'

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token: process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN,
  useCdn: false,
})

// One fixed document holds the count. A fixed ID makes the increment atomic;
// looking the document up and creating it when missing could create duplicates
// when two visitors arrived together.
const STATS_ID = 'siteStats'

// Counting only runs on the live production deployment (Vercel sets VERCEL_ENV).
// Staging, previews and local copies neither count nor show the counter, so the
// number starts at 0 the moment the real site goes live.
const isLive = () => process.env.VERCEL_ENV === 'production'

// POST: record one visit to the home page. The footer only calls this from "/".
export async function POST() {
  if (!isLive()) return NextResponse.json({ active: false, count: 0 })

  const blocked = await blockBots()
  if (blocked) return blocked

  try {
    const updated = await client
      .transaction()
      .createIfNotExists({ _id: STATS_ID, _type: 'siteStats', visitorCount: 0 })
      .patch(STATS_ID, (p) =>
        p.inc({ visitorCount: 1 }).set({ lastUpdated: new Date().toISOString() }),
      )
      .commit({ returnDocuments: true })
    // returnDocuments gives back the changed document(s) as an array.
    const count = updated.find((d) => d._id === STATS_ID)?.visitorCount
    return NextResponse.json({ active: true, count: count ?? 0 })
  } catch (error) {
    console.error('Visit counter error:', error.message)
    return NextResponse.json({ active: false, count: 0 }, { status: 500 })
  }
}

// GET: read the current count (used on every page to show the number).
export async function GET() {
  if (!isLive()) return NextResponse.json({ active: false, count: 0 })
  try {
    const stats = await client.fetch(`*[_id == $id][0]{ visitorCount }`, { id: STATS_ID })
    return NextResponse.json({ active: true, count: stats?.visitorCount || 0 })
  } catch (error) {
    return NextResponse.json({ active: false, count: 0 }, { status: 500 })
  }
}
