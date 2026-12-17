import { Suspense } from "react"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import EventDetailPage from "@/components/news/EventDetailPage"
import { pageMeta, clip, SITE_NAME } from "@/lib/seo"
import { getNewsItem } from "@/lib/seoData"

// The event is chosen by ?slug=, so the tab title and link preview use that event.
export async function generateMetadata({ searchParams }) {
  const { slug } = await searchParams
  const e = typeof slug === "string" && slug ? await getNewsItem(slug) : null
  if (!e) return {}
  return pageMeta({
    title: e.title, description: clip(e.excerpt) || `An event from ${SITE_NAME}.`,
    path: `/pasteventdetails?slug=${encodeURIComponent(slug)}`, image: e.imageUrl,
  })
}

export default function PastEventPage() {
  return (
    <>
      <Navbar />
      <main>
        <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
          <EventDetailPage />
        </Suspense>
      </main>
      <Footer />
    </>
  )
}
 