import { notFound } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BlockWall from "@/components/campaign/BlockWall";
import WallHero from "@/components/campaign/WallHero";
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

      <WallHero
        label={content.campaignName || project.title}
        title={content.wallTitle}
        intro={content.wallIntro}
        stats={[
          [wall.honoured.toLocaleString(), "Donors honoured"],
          [fixed ? `${totals.claimed.toLocaleString()} / ${settings.totalBlocks.toLocaleString()}` : totals.claimed.toLocaleString(), fixed ? "Bricks claimed" : "Bricks given"],
          ["$" + Math.round(totals.raised).toLocaleString(), "Raised for the building"],
        ]}
        ctaHref={campaignOpen ? campaignHref : null}
        ctaLabel={`Add your name — $${settings.price.toLocaleString()} per brick\u00a0→`}
      />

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
