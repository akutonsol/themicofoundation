import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AnniversaryPage from "@/components/shared/AnniversaryPage";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: '190 years of The Mico', description: 'Celebrating 190 years of excellence in education, leadership and nation-building at The Mico University College.', path: "/anniversary" });

export default function Page() {
  return (
    <>
      <Navbar />
      <AnniversaryPage />
      <Footer />
    </>
  );
}
