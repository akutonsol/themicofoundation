import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Contact from "@/components/Contact/Contact";
import FAQ from '@/components/home/FAQ'
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: 'Contact us', description: 'Contact The Mico Foundation, and find answers to common questions.', path: "/contact" });

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Contact />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
