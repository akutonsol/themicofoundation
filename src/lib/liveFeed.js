// Server-only: the public "live donations" feed shown site-wide.
//
// Only REAL completed donations are ever shown. Privacy rules:
//  • A donor is named only if they ticked "Show my first name in the live donor
//    feed" — and then only as first name + last initial ("Marcia B.") with city.
//  • Everyone else (opted out, anonymous brick donors, donations made before the
//    feed existed) appears as "Someone", with no city.
//  • Dollar amounts are never exposed; brick counts are.
// The query projects only these display fields — never email, phone or address.

import { createHash } from 'crypto'
import { createClient } from '@sanity/client'
import { getCampaignProject } from './blockCampaign'

const sanity = createClient({
  projectId:  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset:    process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token:      process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN,
  useCdn:     false,
  perspective: 'published',
})

const FEED_DAYS = 7
const JAMAICA_OFFSET_MS = 5 * 3600 * 1000 // UTC-5, no daylight saving

// "Marcia B." from the donor's own form entry, or "Someone".
export function feedIdentity({ firstName, lastName, city, showInFeed, anonymous }) {
  const first = String(firstName || '').trim().split(/\s+/)[0] || ''
  const initial = String(lastName || '').trim().charAt(0)
  if (!showInFeed || anonymous || !first) return { feedName: 'Someone', feedCity: '' }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1)
  return {
    feedName: (cap(first.slice(0, 30)) + (initial ? ` ${initial.toUpperCase()}.` : '')).trim(),
    feedCity: String(city || '').trim().slice(0, 40),
  }
}

function startOfJamaicaDay(now = Date.now()) {
  const local = now - JAMAICA_OFFSET_MS
  return new Date(local - (local % 86400000) + JAMAICA_OFFSET_MS).toISOString()
}

// Milestones worth celebrating: 10, 25, 50, 100, then every 50 to 500, then every 100.
function milestoneAtOrBelow(n) {
  if (n < 10) return 0
  if (n < 25) return 10
  if (n < 50) return 25
  if (n < 100) return 50
  if (n < 500) return Math.floor(n / 50) * 50
  return Math.floor(n / 100) * 100
}

export async function getLiveFeed({ projectId, projectSlug } = {}) {
  if (!projectId && projectSlug) {
    projectId = await sanity.fetch('*[_type == "project" && slug.current == $s][0]._id', { s: projectSlug })
    if (!projectId) return { items: [], today: 0, generatedAt: new Date().toISOString() }
  }
  const since = new Date(Date.now() - FEED_DAYS * 86400000).toISOString()
  const today = startOfJamaicaDay()
  const projectFilter = projectId ? '&& project._ref == $pid' : ''

  const { rows, todayCount } = await sanity.fetch(
    `{
      "rows": *[_type == "donation" && status == "completed" && processedAt > $since ${projectFilter}]
        | order(processedAt desc)[0...12]{
          _id, processedAt, feedName, feedCity, blockCount, donationType,
          projectTitle, "projectSlug": project->slug.current
        },
      "todayCount": count(*[_type == "donation" && status == "completed" && processedAt > $today ${projectFilter}])
    }`,
    { since, today, pid: projectId || '' },
  )

  const items = (rows || []).map(r => {
    const named = r.feedName && r.feedName !== 'Someone'
    return {
      id:       createHash('sha1').update(r._id).digest('hex').slice(0, 12),
      name:     named ? r.feedName : 'Someone',
      city:     named ? (r.feedCity || '') : '',
      bricks:   r.blockCount > 0 ? r.blockCount : 0,
      monthly:  r.donationType === 'monthly',
      project:  r.projectTitle || '',
      projectSlug: r.projectSlug || '',
      at:       r.processedAt,
    }
  })

  const out = { items, today: todayCount || 0, generatedAt: new Date().toISOString() }

  // Campaign pages also get live totals and the latest milestone.
  if (projectId) {
    const project = await getCampaignProject({ id: projectId }).catch(() => null)
    if (project) {
      const gifts = await sanity.fetch(
        `*[_type in ["donation", "mucfaDonation"] && project._ref == $pid && status == "completed" && blockCount > 0]
          | order(processedAt asc){ blockCount, amount, processedAt }`,
        { pid: projectId },
      )
      let claimed = 0, raised = 0, milestone = null
      for (const g of gifts || []) {
        const before = claimed
        claimed += g.blockCount || 0
        raised  += g.amount || 0
        const crossed = milestoneAtOrBelow(claimed)
        if (crossed > 0 && crossed > before) milestone = { value: crossed, at: g.processedAt }
      }
      if (milestone && Date.now() - Date.parse(milestone.at) > 48 * 3600 * 1000) milestone = null
      out.campaign = { claimed, raised, donors: (gifts || []).length, milestone }
    }
  }
  return out
}
