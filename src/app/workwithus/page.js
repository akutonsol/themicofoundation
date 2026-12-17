import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/WorkwithUs/HeroSection";
import SponsorhshipForm from "@/components/WorkwithUs/SponsorhshipForm";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: 'Work with us', description: 'Work with The Mico Foundation: opportunities to join, volunteer and partner with us.', path: "/workwithus" });

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <SponsorhshipForm />
      </main>
      <Footer />
    </>
  );
}
