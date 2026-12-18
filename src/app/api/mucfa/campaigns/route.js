import { NextResponse } from 'next/server'
import { hasSession } from '@/lib/mucfaAuth'
import { getCampaigns } from '@/lib/mucfaStore'

export const dynamic = 'force-dynamic'

// Campaign names and brick prices for the Mucfa upload page.
export async function GET(request) {
  if (!hasSession(request)) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 })
  try {
    return NextResponse.json({ campaigns: await getCampaigns() }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error('[mucfa/campaigns]', err.message)
    return NextResponse.json({ error: 'Campaigns could not be loaded. Please try again.' }, { status: 502 })
  }
}
