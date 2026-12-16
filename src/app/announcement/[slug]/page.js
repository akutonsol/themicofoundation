import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AnnouncementDetailPage from "@/components/news/AnnouncementDetailPage";
import { pageMeta, clip, SITE_NAME } from "@/lib/seo";
import { getAnnouncement } from "@/lib/seoData";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const a = await getAnnouncement(slug);
  if (!a) return {};
  return pageMeta({
    title: a.title, description: clip(a.excerpt) || `An announcement from ${SITE_NAME}.`, path: `/announcement/${slug}`,
    image: a.imageUrl, type: "article", publishedTime: a.date, modifiedTime: a._updatedAt,
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  if ((await getAnnouncement(slug)) === null) notFound();

  return (
    <>
      <Navbar />

  <AnnouncementDetailPage slug={slug} />   

      <Footer />
    </>
  );
}