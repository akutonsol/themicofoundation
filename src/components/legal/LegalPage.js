import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { client } from "@/sanity/lib/sanity";
import { getContactEmail } from "@/lib/contactEmail";

const font = { fontFamily: "'Manrope', sans-serif" };

export const getLegalPage = page =>
  client.fetch(`*[_type == "legalPage" && page == $page][0]{title, lastUpdated, intro, sections[]{heading, body}}`, { page });

// Plain text from the Studio: blank line = new paragraph, lines starting "- " = bullet list.
function Body({ text, email }) {
  const blocks = String(text || "").replaceAll("{email}", email).trim().split(/\n\s*\n/);
  return blocks.map((block, i) => {
    const lines = block.split("\n").map(l => l.trim()).filter(Boolean);
    if (lines.length && lines.every(l => l.startsWith("- "))) {
      return (
        <ul key={i} className="mb-4 list-disc space-y-1.5 pl-6">
          {lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}
        </ul>
      );
    }
    return <p key={i} className="mb-4">{lines.join(" ")}</p>;
  });
}

export default async function LegalPage({ page }) {
  const [doc, email] = await Promise.all([getLegalPage(page), getContactEmail(client)]);
  if (!doc) notFound();
  const updated = doc.lastUpdated
    ? new Date(`${doc.lastUpdated}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : null;

  return (
    <>
      <Navbar />
      <main className="bg-[#FAF9F6] px-6 pb-20 pt-32 sm:px-10">
        <article className="mx-auto max-w-[820px] text-[17px] leading-[1.7] text-[#3A3D4B]" style={font}>
          <h1 className="text-[36px] font-semibold leading-tight tracking-[-0.02em] text-[#040617] sm:text-[44px]">{doc.title}</h1>
          {updated && <p className="mt-3 text-[15px] text-[#8A8E9D]">Last updated: {updated}</p>}
          {doc.intro && <div className="mt-8"><Body text={doc.intro} email={email} /></div>}
          {(doc.sections || []).map((s, i) => (
            <section key={i} className="mt-10">
              <h2 className="mb-3 text-[22px] font-semibold text-[#040617]">{s.heading}</h2>
              <Body text={s.body} email={email} />
            </section>
          ))}
        </article>
      </main>
      <Footer />
    </>
  );
}
