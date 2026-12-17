import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Messages from "@/components/messages/Messages";

export const metadata = {
  title: "Archived Messages | The Mico Foundation",
};

export default function Page() {
  return (
    <>
      <Navbar />
      <main>
        <Messages archived />
      </main>
      <Footer />
    </>
  );
}
