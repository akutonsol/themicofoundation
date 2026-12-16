import { SITE_URL } from '@/lib/siteUrl'

export const SITE_NAME = 'The Mico Foundation'
export const SITE_DESCRIPTION =
  'The Mico Foundation supports The Mico University College in Jamaica: preserving the legacy of the Lady Mico Trust and funding education projects, scholarships and restoration.'
export const DEFAULT_OG_IMAGE = {
  url: '/images/home-static/mico-frontgate.jpg',
  width: 2000,
  height: 876,
  alt: SITE_NAME,
}

// One line of plain text, cut at a word boundary, for descriptions.
export function clip(text, max = 158) {
  const t = String(text || '').replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  return t.slice(0, max).replace(/\s+\S*$/, '').replace(/[,;:.\-–]+$/, '') + '…'
}

// Title, description, canonical address and share-preview tags for one page.
export function pageMeta({ title, description, path, image, type = 'website', publishedTime, modifiedTime }) {
  const full = `${title} | ${SITE_NAME}`
  const ogImage = image ? { url: image, width: 1200, height: 630, alt: title } : DEFAULT_OG_IMAGE
  return {
    title,
    description,
    ...(path ? { alternates: { canonical: path } } : {}),
    openGraph: {
      title: full,
      description,
      url: path || '/',
      siteName: SITE_NAME,
      locale: 'en_JM',
      type,
      images: [ogImage],
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: { card: 'summary_large_image', title: full, description, images: [ogImage.url] },
  }
}

export { SITE_URL }
