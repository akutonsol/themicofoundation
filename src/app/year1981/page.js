import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Year1981Page from '@/components/shared/Year1981Page';
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: '1981', description: '1981, the year The Mico Foundation was founded to support The Mico University College.', path: "/year1981" });

export default function Year1981Route() {
  return (
    <main>
      <Navbar />
      <Year1981Page />
      <Footer />
    </main>
  );
}
