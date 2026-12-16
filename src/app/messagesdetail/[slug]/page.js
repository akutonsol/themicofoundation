import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import MessageDetail from "@/components/messages/MessageDetail";
import { pageMeta, clip, SITE_NAME } from "@/lib/seo";
import { getMessage } from "@/lib/seoData";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const m = await getMessage(slug);
  if (!m) return {};
  return pageMeta({
    title: m.role ? `${m.name}, ${m.role}` : m.name,
    description: clip(m.quote) || `A message from ${m.name} of ${SITE_NAME}.`,
    path: `/messagesdetail/${slug}`, image: m.imageUrl,
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  if ((await getMessage(slug)) === null) notFound();
  return (
    <>
      <Navbar />
      <MessageDetail slug={slug} />
      <Footer />
    </>
  );
}