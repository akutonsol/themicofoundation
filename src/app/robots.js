import { SITE_URL } from '@/lib/siteUrl'

// Staging / preview sites ask search engines to stay away; the live site points them to the sitemap.
export default function robots() {
  if (process.env.VERCEL_ENV === 'preview') {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/studio', '/login', '/mucfa', '/controlcenter', '/api/', '/embed/'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
