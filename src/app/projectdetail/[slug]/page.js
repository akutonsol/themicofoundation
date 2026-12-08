import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProjectDetailPage from "@/components/projects/ProjectDetailPage";
import DonationForm from "@/components/shared/DonationForm";
import CampaignCallout from "@/components/campaign/CampaignCallout";
import { getCampaignPageData } from "@/lib/blockCampaign";
import LiveFeedPanel from "@/components/live/LiveFeedPanel";

export const revalidate = 60;

export default async function Page({ params }) {
  const { slug } = await params;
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
