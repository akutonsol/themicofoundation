// The public address of THIS deployment, used in payment return links, emails and
// the Wix widgets. Set NEXT_PUBLIC_SITE_URL in Vercel (different for Preview and
// Production). If it is missing, fall back by environment so the production site
// can never point back at the staging address.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_ENV === 'production'
    ? 'https://themicofoundationja.org'
    : 'https://mico.themicofoundationja.org')
).replace(/\/$/, '')
