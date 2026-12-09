const DEFAULT_CONTACT_EMAIL = 'donations@themicofoundation.org'
const EMAIL = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/

// The donor-facing contact address, editable in the CMS (Settings → Donation Emails).
// Falls back to the default so a payment or receipt never fails over this setting.
export async function getContactEmail(sanity) {
  try {
    const value = String(await sanity.fetch('*[_id == "donationEmailSettings"][0].contactEmail') || '').trim()
    return EMAIL.test(value) ? value : DEFAULT_CONTACT_EMAIL
  } catch (err) {
    console.error('[getContactEmail]', err.message)
    return DEFAULT_CONTACT_EMAIL
  }
}
