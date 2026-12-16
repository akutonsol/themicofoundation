import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import UpcomingEventDetails from "@/components/news/UpcomingEventDetails";
import JsonLd from "@/components/shared/JsonLd";
import { pageMeta, clip, SITE_NAME, SITE_URL } from "@/lib/seo";
import { getUpcomingEvent } from "@/lib/seoData";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const e = await getUpcomingEvent(slug);
  if (!e) return {};
  return pageMeta({
    title: e.title, description: clip(e.excerpt || e.description) || `An upcoming event from ${SITE_NAME}.`,
    path: `/upcomingevents/${slug}`, image: e.imageUrl,
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  const e = await getUpcomingEvent(slug);
  if (e === null) notFound();
  return (
    <>
      {e && <JsonLd data={{
        "@context": "https://schema.org", "@type": "Event", name: e.title, description: clip(e.excerpt || e.description),
        ...(e.date ? { startDate: e.date } : {}), ...(e.imageUrl ? { image: [e.imageUrl] } : {}),
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        ...(e.location ? { location: { "@type": "Place", name: e.location } } : {}),
        url: `${SITE_URL}/upcomingevents/${slug}`, organizer: { "@type": "NGO", name: SITE_NAME, url: SITE_URL },
      }} />}
      <Navbar />
      <UpcomingEventDetails slug={slug} />
      <Footer />
    </>
  );
}