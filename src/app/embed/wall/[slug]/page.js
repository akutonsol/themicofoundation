import { notFound } from "next/navigation";
import BlockWall from "@/components/campaign/BlockWall";
import { getWallData } from "@/lib/blockCampaign";

// Shown inside an iframe on another website (the Wix site); always current.
// Optional address settings let the Wix page supply its own heading and button:
//   ?title=hide   hides the heading
//   ?button=hide  hides the "Add your name" button

import { SITE_URL as SITE } from "@/lib/siteUrl";
const font = { fontFamily: "'Manrope', sans-serif" };

export const metadata = { title: "Miconians Legacy Wall", robots: { index: false, follow: false } };

export default async function EmbedWallPage({ params, searchParams }) {
  const { slug } = await params;
  const q = await searchParams;
  const hideTitle = q?.title === "hide";
  const hideButton = q?.button === "hide";
  const data = await getWallData(slug);
  if (!data) notFound();

  const { project, content, settings, totals, status, wall } = data;
  const fixed = settings.wallMode === "fixed";
  const campaignHref = `${SITE}/campaign/${project.slug}`;
  const campaignOpen = status === "active";

  const stats = [
    [wall.honoured.toLocaleString(), "Donors honoured"],
    [fixed ? `${totals.claimed.toLocaleString()} / ${settings.totalBlocks.toLocaleString()}` : totals.claimed.toLocaleString(), fixed ? "Bricks claimed" : "Bricks given"],
    ["$" + Math.round(totals.raised).toLocaleString(), "Raised"],
  ];

  return (
    <main style={{ background: "#FFFDF9", minHeight: "100vh", padding: "20px clamp(12px, 3vw, 32px) 28px", ...font }}>
      <style>{`html, body { margin: 0; background: #FFFDF9; }`}</style>
      <div style={{ maxWidth: "1590px", margin: "0 auto" }}>
        {!hideTitle && <h1 style={{ ...font, fontSize: "clamp(22px, 3.2vw, 34px)", fontWeight: 800, color: "#040617", margin: "0 0 6px", textAlign: "center" }}>
          {content.wallTitle}
        </h1>}
        <div style={{ display: "flex", justifyContent: "center", gap: "clamp(16px, 4vw, 40px)", flexWrap: "wrap", margin: "0 0 20px" }}>
          {stats.map(([value, label]) => (
            <div key={label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: "clamp(18px, 2.4vw, 26px)", fontWeight: 800, color: "#040617" }}>{value}</div>
              <div style={{ fontSize: "13px", color: "#6F7181" }}>{label}</div>
            </div>
          ))}
        </div>

        <BlockWall
          engraved={wall.engraved}
          pendingBlocks={wall.pendingBlocks}
          totalBlocks={fixed ? settings.totalBlocks : null}
          campaignHref={campaignHref}
          campaignOpen={campaignOpen}
          linkTarget="_top"
        />

        {campaignOpen && !hideButton && (
          <div style={{ textAlign: "center", marginTop: "24px" }}>
            <a href={campaignHref} target="_top" style={{ ...font, display: "inline-block", padding: "14px 26px", borderRadius: "100px", background: "#F3AF19", color: "#040617", fontWeight: 700, textDecoration: "none" }}>
              Add your name — ${settings.price.toLocaleString()} per brick →
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
