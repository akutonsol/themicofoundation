import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import TrusteeLegacySection from "@/components/trustees/TrusteeLegacySection";
import TeamProfileFeature from "@/components/trustees/TeamProfileFeature";
import FormerTrusteesSection from "@/components/trustees/FormerTrusteesSection";
import TrusteeGallery from "@/components/trustees/TrusteeGallery";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: 'Trustees', description: 'The trustees and former trustees of The Mico Foundation, and the Lady Mico Trust legacy behind it.', path: "/trustees" });

export default function TrusteesPage() {
  return (
    <>
      <Navbar />
      <main>
        <TrusteeLegacySection />
        <TeamProfileFeature />
        <FormerTrusteesSection />
        <TrusteeGallery />
      </main>
      <Footer />
    </>
  );
}