import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import DonatePageClient from "@/components/shared/DonatePageClient";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: 'Donate', description: 'Donate to The Mico Foundation to support education projects at The Mico University College. Secure card donations.', path: "/donate" });

export default function Page() {
  return (
    <main>
      <Navbar />
      <DonatePageClient />
      <Footer />
    </main>
  );
}
