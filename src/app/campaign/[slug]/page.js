import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DonationForm from "@/components/shared/DonationForm";
import CampaignHero from "@/components/campaign/CampaignHero";
import Brick, { BrickStyles } from "@/components/campaign/Brick";
import LiveFeedPanel from "@/components/live/LiveFeedPanel";
import { getCampaignPageData } from "@/lib/blockCampaign";
import { urlFor } from "@/sanity/lib/sanity";
import { pageMeta, clip } from "@/lib/seo";

// Live counts (blocks claimed, raised) — refresh at most every 30 seconds.
export const revalidate = 30;

const inter = { fontFamily: "'Manrope', sans-serif" };

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getCampaignPageData(slug);
  if (!data) return {};
  const hero = data.project.image ? urlFor(data.project.image).width(1200).height(630).fit("crop").url() : undefined;
  return pageMeta({
    title: data.content.headline,
    description: clip(data.content.intro) || `Donate a block to ${data.project.title} and have your name engraved on the Wall of Honour.`,
    path: `/campaign/${slug}`, image: hero,
  });
}

export default async function CampaignPage({ params }) {
  const { slug } = await params;
  const data = await getCampaignPageData(slug);
  if (!data) notFound();

  const { project, content, settings, status, remaining } = data;
  const heroImageUrl = project.image ? urlFor(project.image).width(2000).url() : null;
  const wallHref = `/campaign/${project.slug}/wall`;
  const storyParas = (content.buildingStory ||
    `Each block on this page stands for a real part of the building restored through ${project.title}. ` +
    `Every block given goes directly towards restoring the building.\n\n` +
    `When you donate, your name is engraved on every block you give, on our permanent Wall of Honour, so your part in this landmark's story is remembered.`
  ).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);

  const blockCampaign = {
    projectId: project.id,
    title: project.title,
    slug: project.slug,
    location: project.location,
    photo: heroImageUrl,
    blockImageUrl: content.blockImage ? urlFor(content.blockImage).width(1400).url() : null,
    autoApprove: settings.autoApprove,
    campaignName: content.campaignName,
    price: settings.price,
    maxPerGift: settings.maxPerGift,
    remaining,
    wallHref,
  };

  return (
    <main style={{ background: "#FFFDF9" }}>
      <Navbar />
      <CampaignHero data={data} heroImageUrl={heroImageUrl} />

      {/* What the blocks represent */}
      <section style={{ padding: "88px clamp(24px, 8vw, 165px) 24px" }}>
        <div className="camp-story" style={{ maxWidth: "1590px", margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: "64px", alignItems: "center" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px", padding: "14px", background: "linear-gradient(180deg,#D8CDBC 0%,#C9BCA8 100%)", borderRadius: "20px", boxShadow: "inset 0 2px 10px rgba(60,40,20,0.25)" }}>
            <BrickStyles />
            {["Your Name", "", "", "", "Your Name", "", "", "", "Your Name"].map((n, i) => (
              <div key={i} style={{ aspectRatio: "2.6" }}>
                <Brick name={n} seed={i} variant={n ? "engraved" : "filler"} fontSize={16} />
              </div>
            ))}
          </div>
          <div>
            <p style={{ ...inter, fontSize: "14px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#8A6D1F", margin: "0 0 14px" }}>What your block represents</p>
            <h2 style={{ ...inter, fontSize: "clamp(34px, 3.6vw, 52px)", fontWeight: 800, letterSpacing: "-1px", lineHeight: 1.02, color: "#040617", margin: "0 0 22px" }}>
              A real building, rebuilt by real people<span style={{ color: "#FFD900" }}>.</span>
            </h2>
            {storyParas.map((p, i) => (
              <p key={i} style={{ ...inter, fontSize: "18px", lineHeight: 1.7, color: "#4B4D5C", margin: "0 0 16px" }}>{p}</p>
            ))}
            <ol style={{ ...inter, listStyle: "none", padding: 0, margin: "26px 0 0", display: "grid", gap: "12px" }}>
              {[
                `Choose how many blocks to give — $${settings.price.toLocaleString()} each.`,
                "Enter your details and complete your secure card donation.",
                settings.autoApprove
                  ? "Tick to have your full name engraved on your bricks — otherwise they show as Anonymous."
                  : "Tick to have your full name engraved on your bricks once approved — otherwise they show as Anonymous.",
              ].map((t, i) => (
                <li key={i} style={{ display: "flex", gap: "14px", alignItems: "flex-start", fontSize: "17px", color: "#040617", lineHeight: 1.5 }}>
                  <span style={{ flexShrink: 0, width: "30px", height: "30px", borderRadius: "50%", background: "#040617", color: "#FFD900", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 700 }}>{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <style>{`@media (max-width: 1024px) { .camp-story { grid-template-columns: 1fr !important; gap: 40px !important; } }`}</style>
      </section>

      {/* Donate */}
      <div id="donate-blocks" style={{ scrollMarginTop: "90px" }}>
        {status === "active" ? (
          <>
            <DonationForm blockCampaign={blockCampaign} hideIntro />
            <section style={{ padding: "0 clamp(24px, 8vw, 165px) 72px" }}>
              <div style={{ maxWidth: "760px", margin: "0 auto" }}>
                <LiveFeedPanel projectId={project.id} title="Latest bricks" emptyText="No bricks given this week yet — yours could be the first." />
              </div>
            </section>
          </>
        ) : (
          <section style={{ padding: "64px clamp(24px, 8vw, 165px) 96px" }}>
            <div style={{ maxWidth: "760px", margin: "0 auto", textAlign: "center", background: "#F5F1E8", borderRadius: "24px", padding: "48px 32px" }}>
              <h2 style={{ ...inter, fontSize: "34px", fontWeight: 800, color: "#040617", margin: "0 0 12px" }}>
                {status === "upcoming" ? "Block donations open soon" : status === "soldOut" ? "Every block has been claimed" : "This campaign has closed"}
              </h2>
              <p style={{ ...inter, fontSize: "18px", lineHeight: 1.6, color: "#4B4D5C", margin: "0 0 26px" }}>
                {status === "upcoming"
                  ? "Check back when the countdown ends to claim your blocks."
                  : `Thank you to everyone who helped restore the ${project.title}. You can still support the project with a general donation.`}
              </p>
              <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                <a href={wallHref} style={{ ...inter, padding: "14px 26px", borderRadius: "100px", background: "#040617", color: "#FFD900", fontWeight: 700, textDecoration: "none" }}>View the Wall of Honour</a>
                {status !== "upcoming" && (
                  <a href={`/projectdetail/${project.slug}`} style={{ ...inter, padding: "14px 26px", borderRadius: "100px", border: "1px solid #040617", color: "#040617", fontWeight: 600, textDecoration: "none" }}>Support the project</a>
                )}
              </div>
            </div>
          </section>
        )}
      </div>

      <Footer />
    </main>
  );
}
