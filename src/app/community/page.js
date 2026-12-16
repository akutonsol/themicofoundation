import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import JoinCommunity from '@/components/community/JoinCommunity';
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: 'Join the community', description: 'Join The Mico Community to stay connected, receive updates and support the work of The Mico Foundation.', path: "/community" });

export default function Page() {
  return (
    <main>
      <Navbar />
      <JoinCommunity />
      <Footer />
    </main>
  );
}
