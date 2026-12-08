import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ProjectDetailPage from "@/components/projects/ProjectDetailPage";
import DonationForm from "@/components/shared/DonationForm";
import CampaignCallout from "@/components/campaign/CampaignCallout";
import { getCampaignPageData } from "@/lib/blockCampaign";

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
      <Footer />
    </>
  );
}
