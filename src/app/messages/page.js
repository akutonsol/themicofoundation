import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import Messages from "@/components/messages/Messages";
import { pageMeta } from "@/lib/seo";


export const metadata = pageMeta({ title: 'Messages', description: 'Messages from the chairman and leadership of The Mico Foundation.', path: "/messages" });

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Messages />
      </main>
      <Footer />
    </>
  );
}