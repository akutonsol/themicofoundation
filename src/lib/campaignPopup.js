import { client } from '@/sanity/lib/sanity'

// Shared by the two site popups so they never appear on top of each other.
export const CAMPAIGN_SEEN_KEY = 'mf_campaign_popup_seen'

// Never shown in the CMS or the Wix widgets.
const NEVER_ON = ['/studio', '/controlcenter', '/embed', '/mucfa']
// Doesn't open by itself on the pages it leads to; the side tab still shows there.
const NO_AUTO_OPEN = ['/campaign', '/donate']

const PROJECT = `{ title, "slug": slug.current, "live": approved == true && blockCampaign.enabled == true, "price": blockCampaign.pricePerBlock }`

const QUERY = `*[_id == "blockCampaignPopup"][0]{
  enabled, eyebrow, heading, message, buttonText, dismissText, videoX, videoY, videoSize,
  "coverUrl": coverImage.asset->url,
  "coverRatio": coverImage.asset->metadata.dimensions.aspectRatio,
  "videoUrl": video.asset->url,
  "posterUrl": poster.asset->url,
  "project": coalesce(
    campaign->${PROJECT},
    *[_type == "project" && approved == true && blockCampaign.enabled == true][0]${PROJECT}
  )
}`

export function campaignPopupSeen() {
  try { return sessionStorage.getItem(CAMPAIGN_SEEN_KEY) === '1' } catch (_) { return false }
}

export function campaignPopupOpensOn(pathname) {
  return !NO_AUTO_OPEN.some(p => pathname.startsWith(p))
}

// The popup, if it is switched on and this page may show it (or its side tab).
export async function getCampaignPopup(pathname) {
  if (NEVER_ON.some(p => pathname.startsWith(p))) return null
  try {
    const popup = await client.fetch(QUERY)
    return popup?.enabled === true && popup.project?.live && popup.project.slug ? popup : null
  } catch (_) {
    return null
  }
}

// The popup that is about to open by itself on this page, or null.
export async function getDueCampaignPopup(pathname) {
  if (!campaignPopupOpensOn(pathname) || campaignPopupSeen()) return null
  return getCampaignPopup(pathname)
}
