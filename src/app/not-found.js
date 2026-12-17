import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex min-h-[60vh] flex-col items-center justify-center bg-[#FAF9F6] px-6 py-20 text-center">
        <p className="text-[15px] uppercase tracking-[0.2em] text-[#8A8E9D]" style={{ fontFamily: "'Manrope', sans-serif" }}>404</p>
        <h1 className="mt-3 text-[clamp(34px,4.2vw,56px)] font-bold leading-[1.05] tracking-[-0.03em] text-[#040617]" style={{ fontFamily: "'Manrope', sans-serif" }}>
          We couldn't find that page
        </h1>
        <p className="mt-4 max-w-[520px] text-[17px] text-[#5A5E6D]" style={{ fontFamily: "'Manrope', sans-serif" }}>
          The link may be old, or the page may have moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="rounded-full bg-[#0B1B36] px-6 py-3 text-[15px] font-semibold text-white">Go to the home page</Link>
          <Link href="/news" className="rounded-full border border-[#040617] px-6 py-3 text-[15px] font-semibold text-[#040617]">See news &amp; events</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
