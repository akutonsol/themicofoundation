import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import EndowmentLegacy from '@/components/endowments/EndowmentLegacy';
import EndowmentHero from '@/components/endowments/EndowmentHero';
import MarqueeLines    from '@/components/home/MarqueeLines'  // ← reused directly
import EndowmentTypes from '@/components/endowments/EndowmentTypes';
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: 'Endowments', description: 'Set up a named endowment at The Mico Foundation: a lasting way to support students and programmes at The Mico University College.', path: "/endowments" });

export default function EndowmentPage() {
  return (
    <>
      <Navbar />
      <main>
        <EndowmentLegacy />   {/* hero + cards section (under the banner) */}
        <EndowmentTypes />
        <MarqueeLines />
        {/* <EndowmentHero /> — "A legacy shaped by you" stats section, hidden */}
      </main>
      <Footer />
    </>
  );
}
