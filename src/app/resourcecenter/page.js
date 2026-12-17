import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ResourceCenter from "@/components/ResourceCenter/ResourceCenter";
import DownloadableForms from "@/components/ResourceCenter/DownloadableForms";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: 'Resource center', description: 'Forms, publications and downloads from The Mico Foundation.', path: "/resourcecenter" });

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <ResourceCenter />
      </main>
      <Footer />
    </>
  );
}
