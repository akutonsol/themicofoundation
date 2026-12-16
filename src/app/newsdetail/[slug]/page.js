import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import NewsDetailPage from "@/components/news/NewsDetailPage";
import JsonLd from "@/components/shared/JsonLd";
import { pageMeta, clip, SITE_NAME, SITE_URL } from "@/lib/seo";
import { getNewsItem } from "@/lib/seoData";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const a = await getNewsItem(slug);
  if (!a) return {};
  return pageMeta({
    title: a.title, description: clip(a.excerpt) || `News from ${SITE_NAME}.`, path: `/newsdetail/${slug}`,
    image: a.imageUrl, type: "article", publishedTime: a.date, modifiedTime: a._updatedAt,
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  const a = await getNewsItem(slug);
  if (a === null) notFound();

  return (
    <>
      {a && <JsonLd data={{
        "@context": "https://schema.org", "@type": "NewsArticle", headline: a.title, description: clip(a.excerpt),
        datePublished: a.date, dateModified: a._updatedAt, ...(a.imageUrl ? { image: [a.imageUrl] } : {}),
        mainEntityOfPage: `${SITE_URL}/newsdetail/${slug}`,
        author: { "@type": "Organization", name: SITE_NAME }, publisher: { "@type": "Organization", name: SITE_NAME },
      }} />}
      <Navbar />
      <NewsDetailPage slug={slug} />
      <Footer />
    </>
  );
}