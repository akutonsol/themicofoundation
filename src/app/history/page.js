import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HistoryPage from "@/components/history/HistoryPage"
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: 'Our history', description: 'The history of The Mico, from 1836 and the Lady Mico Trust to today, and the role of The Mico Foundation.', path: "/history" });

export default function Page() {
  return (
    <>
      <Navbar />
      <HistoryPage />
      <Footer />
    </>
  );
}