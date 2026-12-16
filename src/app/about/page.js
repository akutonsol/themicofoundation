import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AboutUs from "@/components/about/AboutUs";
import FoundationVideo from "@/components/about/FoundationVideo";
import Chairmen from "@/components/about/Chairmen";
import SecretaryManager from "@/components/about/SecretaryManager";
import MagazineSection from "@/components/about/MagazineSection"
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: 'About us', description: 'About The Mico Foundation: established in 1981 to support The Mico University College and preserve the legacy of the Lady Mico Trust.', path: "/about" });

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main>
        <AboutUs />
        <FoundationVideo />
        <Chairmen />
        <SecretaryManager />
        <MagazineSection />
      </main>
      <Footer />
    </>
  );
}
 