import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BlockWall from "@/components/campaign/BlockWall";
import LiveFeedPanel from "@/components/live/LiveFeedPanel";
import { getWallData } from "@/lib/blockCampaign";

// Newly approved names appear within a minute.
export const revalidate = 60;

const inter = { fontFamily: "'Manrope', sans-serif" };

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getWallData(slug);
  if (!data) return {};
  return {
    title: data.content.wallTitle,
    description: data.content.wallIntro || `Every donor who helped restore the ${data.project.title}, engraved block by block.`,
  };
}

export default async function WallPage({ params }) {
  const { slug } = await params;
  const data = await getWallData(slug);
  if (!data) notFound();

  const { project, content, settings, totals, status, wall } = data;
  const fixed = settings.wallMode === "fixed";
  const campaignHref = `/campaign/${project.slug}`;
  const campaignOpen = status === "active";

  return (
    <main style={{ background: "#FFFDF9" }}>
      <Navbar />

      <section style={{ background: "#040617", color: "white", padding: "88px clamp(24px, 8vw, 165px) 72px", textAlign: "center" }}>
        <p style={{ ...inter, display: "inline-block", fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#040617", background: "#FFD900", borderRadius: "100px", padding: "6px 16px", margin: "0 0 22px" }}>
          {content.campaignName || project.title}
        </p>
        <h1 style={{ ...inter, fontSize: "clamp(40px, 5vw, 72px)", fontWeight: 800, letterSpacing: "-1.5px", lineHeight: 1, margin: "0 auto 20px", maxWidth: "980px" }}>
          {content.wallTitle}
        </h1>
        {content.wallIntro && <p style={{ ...inter, fontSize: "19px", lineHeight: 1.6, color: "rgba(255,255,255,0.75)", maxWidth: "720px", margin: "0 auto 36px" }}>{content.wallIntro}</p>}

        <div style={{ display: "flex", justifyContent: "center", gap: "clamp(24px, 6vw, 72px)", flexWrap: "wrap", margin: "0 0 36px" }}>
          {[
            [wall.honoured.toLocaleString(), "Donors honoured"],
            [(fixed ? `${totals.claimed.toLocaleString()} / ${settings.totalBlocks.toLocaleString()}` : totals.claimed.toLocaleString()), fixed ? "Blocks claimed" : "Blocks given"],
            ["$" + Math.round(totals.raised).toLocaleString(), "Raised for the building"],
          ].map(([v, l]) => (
            <div key={l}>
              <div style={{ ...inter, fontSize: "36px", fontWeight: 700, color: "#FFD900" }}>{v}</div>
              <div style={{ ...inter, fontSize: "14px", color: "rgba(255,255,255,0.6)" }}>{l}</div>
            </div>
          ))}
        </div>

        {campaignOpen && (
          <a href={campaignHref} style={{ ...inter, display: "inline-flex", padding: "16px 28px", borderRadius: "100px", background: "#FFD900", color: "#040617", fontSize: "16px", fontWeight: 700, textDecoration: "none" }}>
            Add your name — ${settings.price.toLocaleString()} per block →
          </a>
        )}
      </section>

      <section style={{ padding: "56px clamp(16px, 6vw, 120px) 96px" }}>
        <div style={{ maxWidth: "1590px", margin: "0 auto" }}>
          <BlockWall
            engraved={wall.engraved}
            pendingBlocks={wall.pendingBlocks}
            totalBlocks={fixed ? settings.totalBlocks : null}
            campaignHref={campaignHref}
            campaignOpen={campaignOpen}
          />
          {wall.pendingBlocks > 0 && (
            <p style={{ ...inter, fontSize: "14px", color: "#6F7181", textAlign: "center", margin: "18px 0 0" }}>
              Shimmering bricks have been donated and are waiting for their names to be engraved.
            </p>
          )}
          <div style={{ maxWidth: "760px", margin: "48px auto 0" }}>
            <LiveFeedPanel projectId={project.id} title="Latest bricks" emptyText="No bricks given this week yet — yours could be the first." />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
