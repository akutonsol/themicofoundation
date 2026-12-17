import { cache } from 'react'
import { client, urlFor } from '@/sanity/lib/sanity'

// Small server-side lookups used for page titles, share previews and structured data.
// Wrapped in cache() so a page and its metadata share one request.
// On a fetch error this gives undefined, so pages can tell "CMS unreachable" (undefined)
// apart from "no such item" (null) and only answer 404 for the second.
const safe = promise => promise.catch(() => undefined)
const cropped = src => (src ? urlFor(src).width(1200).height(630).fit('crop').url() : null)
const cropUrl = url => (url ? `${url}?w=1200&h=630&fit=crop&auto=format` : null)

export const getNewsItem = cache(slug => safe(client.fetch(
  `*[_type == "newsEvent" && slug.current == $slug && approved == true][0]{title, excerpt, type, date, location, "image": featuredImage.asset->url, _updatedAt}`, { slug }
)).then(d => d && { ...d, imageUrl: cropUrl(d.image) }))

export const getUpcomingEvent = cache(slug => safe(client.fetch(
  `*[_type == "newsEvent" && slug.current == $slug && type == "upcoming" && approved == true][0]{title, excerpt, description, date, time, location, "image": featuredImage.asset->url, _updatedAt}`, { slug }
)).then(d => d && { ...d, imageUrl: cropUrl(d.image) }))

export const getAnnouncement = cache(slug => safe(client.fetch(
  `*[_type == "newsEvent" && type == "announcement" && approved == true && slug.current == $slug][0]{title, excerpt, date, "image": featuredImage.asset->url, _updatedAt}`, { slug }
)).then(d => d && { ...d, imageUrl: cropUrl(d.image) }))

export const getMessage = cache(slug => safe(client.fetch(
  `*[_type == "teamMessage" && slug.current == $slug && approved == true][0]{name, role, quote, photo, fullMessagePhoto, _updatedAt}`, { slug }
)).then(d => d && { ...d, imageUrl: cropped(d.fullMessagePhoto || d.photo) }))

export const getProject = cache(slug => safe(client.fetch(
  `*[_type == "project" && slug.current == $slug && approved == true][0]{title, description, location, image, projectDetailImage, _updatedAt}`, { slug }
)).then(d => d && { ...d, imageUrl: cropped(d.projectDetailImage || d.image) }))

export const sitemapEntries = () => safe(client.fetch(`{
  "projects": *[_type == "project" && approved == true && defined(slug.current)]{ "slug": slug.current, _updatedAt },
  "campaigns": *[_type == "project" && approved == true && blockCampaign.enabled == true && defined(slug.current)]{ "slug": slug.current, _updatedAt },
  "news": *[_type == "newsEvent" && type != "announcement" && approved == true && isActive != false && defined(slug.current)]{ "slug": slug.current, type, _updatedAt },
  "announcements": *[_type == "newsEvent" && type == "announcement" && approved == true && isActive != false && defined(slug.current)]{ "slug": slug.current, _updatedAt },
  "messages": *[_type == "teamMessage" && approved == true && defined(slug.current)]{ "slug": slug.current, _updatedAt }
}`))
