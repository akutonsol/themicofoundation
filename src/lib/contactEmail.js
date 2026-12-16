export const DEFAULT_CONTACT_EMAIL = 'donations@themicofoundation.org'
export const SITE_EMAIL_QUERY = '*[_id == "donationEmailSettings"][0].contactEmail'
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/

export function cleanEmail(value) {
  const v = String(value || '').trim()
  return EMAIL.test(v) ? v : DEFAULT_CONTACT_EMAIL
}

// The site email, editable in the CMS (Settings → Site Email). It is shown everywhere on the site,
// in thank-you emails and on receipts. Falls back to the default so nothing fails over this setting.
export async function getContactEmail(sanity) {
  try {
    return cleanEmail(await sanity.fetch(SITE_EMAIL_QUERY))
  } catch (err) {
    console.error('[getContactEmail]', err.message)
    return DEFAULT_CONTACT_EMAIL
  }
}
