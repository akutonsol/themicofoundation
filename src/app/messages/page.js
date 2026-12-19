import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import Messages from "@/components/messages/Messages";
import { pageMeta } from "@/lib/seo";


export const metadata = pageMeta({ title: 'Messages', description: 'Read messages from the chairman and leadership of The Mico Foundation about its work supporting The Mico University College.', path: "/messages" });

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