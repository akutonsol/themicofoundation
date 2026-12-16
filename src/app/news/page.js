import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import NewsEventsPage from "@/components/news/NewsEventsPage";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: 'News and events', description: 'News, upcoming events and announcements from The Mico Foundation.', path: "/news" });

export default function Page() {
  return (
    <>
      <Navbar />
      <NewsEventsPage  />
      <Footer />
    </>
  );
}