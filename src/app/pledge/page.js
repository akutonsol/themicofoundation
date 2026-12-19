import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PledgePage from "@/components/pledge/PledgePage";
import { pageMeta } from "@/lib/seo";
 
export const metadata = pageMeta({ title: 'Make a pledge', description: 'Make a pledge to a project of The Mico Foundation from Jamaica or abroad, in USD, JMD, GBP or CAD, and help The Mico University College.', path: "/pledge" });

export default function Page() {
  return (
    <>
      <Navbar />
      <PledgePage />
     <Footer />
    </>
  );
}