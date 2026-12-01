import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import JoinCommunity from '@/components/community/JoinCommunity';

export const metadata = {
  title: "Join the Community",
  description: "Join The Mico Community to stay connected, receive updates, and support the work of The Mico Foundation.",
};

export default function Page() {
  return (
    <main>
      <Navbar />
      <JoinCommunity />
      <Footer />
    </main>
  );
}
