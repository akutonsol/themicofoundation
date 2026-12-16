import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PledgePage from "@/components/pledge/PledgePage";
import { pageMeta } from "@/lib/seo";
 
export const metadata = pageMeta({ title: 'Make a pledge', description: 'Pledge your support to a project of The Mico Foundation and help The Mico University College.', path: "/pledge" });

export default function Page() {
  return (
    <>
      <Navbar />
      <PledgePage />
     <Footer />
    </>
  );
}