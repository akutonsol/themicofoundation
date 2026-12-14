import { client } from '@/sanity/lib/sanity'

// Shared by the two site popups so they never appear on top of each other.
export const CAMPAIGN_SEEN_KEY = 'mf_campaign_popup_seen'

// Not shown in the CMS, the Wix widgets, or on the pages the popup leads to.
const HIDDEN_ON = ['/studio', '/controlcenter', '/embed', '/campaign', '/donate']

const PROJECT = `{ title, "slug": slug.current, "live": approved == true && blockCampaign.enabled == true, "price": blockCampaign.pricePerBlock }`

const QUERY = `*[_id == "blockCampaignPopup"][0]{
  enabled, eyebrow, heading, message, buttonText,
  "videoUrl": video.asset->url,
  "posterUrl": poster.asset->url,
  "project": coalesce(
    campaign->${PROJECT},
    *[_type == "project" && approved == true && blockCampaign.enabled == true][0]${PROJECT}
  )
}`

// Returns the popup to show on this page, or null.
export async function getDueCampaignPopup(pathname) {
  if (HIDDEN_ON.some(p => pathname.startsWith(p))) return null
  try { if (sessionStorage.getItem(CAMPAIGN_SEEN_KEY) === '1') return null } catch (_) {}
  try {
    const popup = await client.fetch(QUERY)
    return popup?.enabled === true && popup.project?.live && popup.project.slug ? popup : null
  } catch (_) {
    return null
  }
}
