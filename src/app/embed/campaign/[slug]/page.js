import { notFound } from "next/navigation";
import BlockSelectorCard from "@/components/campaign/BlockSelectorCard";
import { getCampaignPageData } from "@/lib/blockCampaign";
import { urlFor } from "@/sanity/lib/sanity";

// The brick card for the Wix site: image and price only. The visitor donates
// on our site, through a button that the Wix page supplies itself.
export const revalidate = 60;
export const metadata = { title: "Brick Campaign", robots: { index: false, follow: false } };

export default async function EmbedCampaignPage({ params }) {
  const { slug } = await params;
  const data = await getCampaignPageData(slug);
  if (!data) notFound();
  const { project, content, settings, remaining } = data;

  const campaign = {
    title: project.title,
    campaignName: content.campaignName,
    blockImageUrl: content.blockImage ? urlFor(content.blockImage).width(1400).url() : null,
    price: settings.price,
    remaining,
  };

  return (
    <main style={{ background: "transparent", padding: "8px" }}>
      <style>{`html, body { margin: 0; background: transparent; }`}</style>
      <BlockSelectorCard campaign={campaign} blocks={1} max={1} anonymous engravingName="Anonymous" locked display />
    </main>
  );
}
