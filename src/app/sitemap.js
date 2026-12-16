import { SITE_URL } from '@/lib/siteUrl'
import { sitemapEntries } from '@/lib/seoData'

export const revalidate = 3600

const STATIC = [
  ['/', 1], ['/about', 0.8], ['/history', 0.6], ['/trustees', 0.7], ['/team', 0.6], ['/endowments', 0.8],
  ['/projects', 0.9], ['/project-overview', 0.6], ['/news', 0.8], ['/messages', 0.6], ['/pledge', 0.7],
  ['/donate', 0.9], ['/community', 0.5], ['/workwithus', 0.5], ['/resourcecenter', 0.5], ['/contact', 0.6], ['/privacy', 0.2], ['/refund', 0.2], ['/terms', 0.2],
  ['/year1981', 0.4], ['/anniversary', 0.6],
]

export default async function sitemap() {
  const d = (await sitemapEntries()) || {}
  const at = (path, entry, priority) => ({ url: `${SITE_URL}${path}`, lastModified: entry?._updatedAt, priority })
  return [
    ...STATIC.map(([path, priority]) => ({ url: `${SITE_URL}${path}`, priority })),
    ...(d.campaigns || []).map(e => at(`/campaign/${e.slug}`, e, 0.9)),
    ...(d.projects || []).map(e => at(`/projectdetail/${e.slug}`, e, 0.7)),
    ...(d.news || []).map(e => {
      const path = e.type === 'upcoming' ? `/upcomingevents/${e.slug}`
        : e.type === 'event' ? `/pasteventdetails?slug=${e.slug}` : `/newsdetail/${e.slug}`
      return at(path, e, 0.6)
    }),
    ...(d.announcements || []).map(e => at(`/announcement/${e.slug}`, e, 0.5)),
    ...(d.messages || []).map(e => at(`/messagesdetail/${e.slug}`, e, 0.5)),
  ]
}
