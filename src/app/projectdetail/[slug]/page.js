import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProjectDetailPage from "@/components/projects/ProjectDetailPage";
import DonationForm from "@/components/shared/DonationForm";
import CampaignCallout from "@/components/campaign/CampaignCallout";
import { getCampaignPageData } from "@/lib/blockCampaign";
import LiveFeedPanel from "@/components/live/LiveFeedPanel";
import { pageMeta, clip, SITE_NAME } from "@/lib/seo";
import { getProject } from "@/lib/seoData";
import { notFound } from "next/navigation";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return {};
  return pageMeta({
    title: p.title, description: clip(p.description) || `${p.title}, a project of ${SITE_NAME}.`,
    path: `/projectdetail/${slug}`, image: p.imageUrl,
  });
}

export default async function Page({ params }) {
  const { slug } = await params;
  // null = no such project; undefined = the CMS could not be reached, so still render.
  if ((await getProject(slug)) === null) notFound();
  // Projects running a block campaign get a banner linking to the campaign page.
  const campaign = await getCampaignPageData(slug).catch(() => null);
  return (
    <>
      <Navbar />
      <ProjectDetailPage slug={slug} />
      {campaign && <CampaignCallout data={campaign} />}
      <DonationForm defaultProject={slug} showTitle={false} compact={true} />
      <section style={{ padding: "0 clamp(24px, 8vw, 165px) 64px" }}>
        <div style={{ maxWidth: "760px", margin: "0 auto" }}>
          <LiveFeedPanel slug={slug} title="Recent supporters of this project" emptyText="No gifts this week yet — be the first to support this project." />
        </div>
      </section>
      <Footer />
    </>
  );
}
