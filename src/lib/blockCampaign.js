// Server-only helpers for "donate a block" campaigns.
//
// A block campaign is a project with `blockCampaign.enabled == true`. Donors pick
// a number of blocks; the price is always computed here on the server (never
// trusted from the browser). Completed donations carry `blockCount` and
// `engravingName`. `wallApproved` is set automatically on payment (unless the
// campaign turns that off), and an Administrator can switch it per donation.
//
// Donation documents contain donor PII, so every query here projects ONLY the
// fields the public pages need (names + counts) — never email/address/phone.

import { createClient } from '@sanity/client'

const sanity = createClient({
  projectId:  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset:    process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2024-01-01',
  token:      process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_TOKEN,
  useCdn:     false,
  perspective: 'published',
})

// Jamaica is UTC-5 all year (no daylight saving).
const JAMAICA_OFFSET = '-05:00'
export const DEFAULT_PRICE = 190
export const DEFAULT_MAX_PER_DONATION = 50

const CAMPAIGN_PROJECTION = `{
  _id,
  title,
  "slug": slug.current,
  location,
  image,
  projectDetailImage,
  "campaign": blockCampaign{
    enabled, campaignName, startDate, endDate, pricePerBlock, maxBlocksPerDonation,
    wallMode, totalBlocks, autoApproveNames, blockImage, headline, subtitle, intro, buildingStory, seoTitle, seoDescription,
    wallTitle, wallIntro
  }
}`

// Raw campaign project by slug (null when the project has no enabled campaign).
export async function getCampaignProject({ slug, id } = {}) {
  const filter = id ? '_id == $key' : 'slug.current == $key'
  const project = await sanity.fetch(
    `*[_type == "project" && approved == true && ${filter}][0]${CAMPAIGN_PROJECTION}`,
    { key: id || slug },
  )
  if (!project?.campaign?.enabled) return null
  return project
}

// Normalised settings with defaults applied.
export function campaignSettings(project) {
  const c = project?.campaign || {}
  const fixed = c.wallMode === 'fixed' && Number.isInteger(c.totalBlocks) && c.totalBlocks > 0
  return {
    price:       c.pricePerBlock > 0 ? c.pricePerBlock : DEFAULT_PRICE,
    maxPerGift:  Number.isInteger(c.maxBlocksPerDonation) && c.maxBlocksPerDonation > 0 ? c.maxBlocksPerDonation : DEFAULT_MAX_PER_DONATION,
    wallMode:    fixed ? 'fixed' : 'auto',
    totalBlocks: fixed ? c.totalBlocks : null,
    autoApprove: c.autoApproveNames !== false, // on unless an Administrator turns it off
    startsAt:    c.startDate ? new Date(`${c.startDate}T00:00:00${JAMAICA_OFFSET}`).toISOString() : null,
    endsAt:      c.endDate   ? new Date(`${c.endDate}T23:59:59${JAMAICA_OFFSET}`).toISOString()   : null,
  }
}

// Block totals across all COMPLETED (paid) donations for this campaign.
// `claimed` counts every paid block, approved or not — a paid block is taken
// even while its name is awaiting approval.
export async function getCampaignTotals(projectId) {
  const rows = await sanity.fetch(
    `*[_type in ["donation", "mucfaDonation"] && project._ref == $pid && status == "completed" && blockCount > 0]{ blockCount, amount }`,
    { pid: projectId },
  )
  let claimed = 0, raised = 0, donors = 0
  for (const r of rows || []) {
    claimed += r.blockCount || 0
    raised  += r.amount || 0
    donors  += 1
  }
  return { claimed, raised, donors }
}

// 'upcoming' | 'active' | 'ended' | 'soldOut'
export function campaignStatus(settings, totals, now = Date.now()) {
  if (settings.startsAt && now < Date.parse(settings.startsAt)) return 'upcoming'
  if (settings.endsAt && now > Date.parse(settings.endsAt)) return 'ended'
  if (settings.wallMode === 'fixed' && totals.claimed >= settings.totalBlocks) return 'soldOut'
  return 'active'
}

// Everything the public campaign page needs, safe to pass to a client component.
export async function getCampaignPageData(slug) {
  const project = await getCampaignProject({ slug })
  if (!project) return null
  const settings = campaignSettings(project)
  const totals = await getCampaignTotals(project._id)
  return {
    project: {
      id: project._id, title: project.title, slug: project.slug, location: project.location || '',
      image: project.projectDetailImage || project.image || null,
    },
    content: {
      campaignName:  project.campaign.campaignName?.trim() || '',
      headline:      project.campaign.headline || `Build ${project.title}, Block by Block`,
      subtitle:      project.campaign.subtitle?.trim() || '',
      seoTitle:      project.campaign.seoTitle?.trim() || '',
      seoDescription: project.campaign.seoDescription?.trim() || '',
      intro:         project.campaign.intro || '',
      buildingStory: project.campaign.buildingStory || '',
      blockImage:    project.campaign.blockImage || null,
      wallTitle:     project.campaign.wallTitle || 'Miconians Legacy Wall',
      wallIntro:     project.campaign.wallIntro || '',
    },
    settings,
    totals,
    status: campaignStatus(settings, totals),
    daysLeft: settings.endsAt ? Math.max(0, Math.ceil((Date.parse(settings.endsAt) - Date.now()) / 86400000)) : null,
    remaining: settings.wallMode === 'fixed' ? Math.max(0, settings.totalBlocks - totals.claimed) : null,
  }
}

// Wall of Honour: one entry per block, in donation order. Approved names are
// engraved; paid-but-unapproved blocks show as "being engraved"; in fixed mode
// the rest of the wall is empty blocks waiting to be claimed.
export async function getWallData(slug) {
  const page = await getCampaignPageData(slug)
  if (!page) return null
  const donations = await sanity.fetch(
    `*[_type in ["donation", "mucfaDonation"] && project._ref == $pid && status == "completed" && blockCount > 0]
      | order(processedAt asc){ "name": engravingName, blockCount, "approved": wallApproved == true, _updatedAt }`,
    { pid: page.project.id },
  )
  // A brick is "new" for 24 hours after its name goes on the wall (approval is
  // the last edit to a completed donation, so _updatedAt marks that moment).
  const newSince = Date.now() - 24 * 3600 * 1000
  const engraved = []
  let pendingBlocks = 0
  let honoured = 0
  for (const d of donations || []) {
    const n = Math.max(0, Math.floor(d.blockCount || 0))
    if (d.approved) {
      honoured += 1
      const name = (d.name || 'Anonymous').trim() || 'Anonymous'
      const isNew = Date.parse(d._updatedAt || 0) > newSince
      for (let i = 0; i < n; i++) engraved.push({ name, isNew })
    } else {
      pendingBlocks += n
    }
  }
  return { ...page, wall: { engraved, pendingBlocks, honoured } }
}

// Validate a block donation request and return the server-trusted values.
// Throws an Error with a donor-friendly message when the request is invalid.
export async function resolveBlockDonation({ projectId, blockCount, anonymous, firstName, lastName }) {
  const count = Number(blockCount)
  if (!Number.isInteger(count)) throw new Error('Please choose a whole number of blocks.')
  if (count < 1) throw new Error('Please choose at least 1 block.')

  const project = await getCampaignProject({ id: projectId })
  if (!project) throw new Error('This campaign is not available.')

  const settings = campaignSettings(project)
  if (count > settings.maxPerGift) {
    throw new Error(`You can give up to ${settings.maxPerGift} blocks at once. For larger gifts, please contact the Foundation.`)
  }

  const totals = await getCampaignTotals(project._id)
  const status = campaignStatus(settings, totals)
  if (status === 'upcoming') throw new Error('This campaign has not started yet.')
  if (status === 'ended')    throw new Error('This campaign has ended. Thank you for your support!')
  if (status === 'soldOut')  throw new Error('Every block on the wall has been claimed. Thank you for your support!')
  if (settings.wallMode === 'fixed') {
    const remaining = settings.totalBlocks - totals.claimed
    if (count > remaining) throw new Error(`Only ${remaining} block${remaining === 1 ? '' : 's'} left — please choose ${remaining} or fewer.`)
  }

  const fullName = `${(firstName || '').trim()} ${(lastName || '').trim()}`.trim()
  return {
    blockCount:    count,
    amount:        Math.round(count * settings.price * 100) / 100,
    wallAnonymous: !!anonymous,
    engravingName: anonymous ? 'Anonymous' : (fullName || 'Anonymous').slice(0, 80),
    projectId:     project._id,
    projectTitle:  project.title,
    projectSlug:   project.slug,
  }
}
