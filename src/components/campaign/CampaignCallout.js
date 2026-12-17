import EngravedBlock from "./EngravedBlock";

const inter = { fontFamily: "'Manrope', sans-serif" };

// Banner on a project's detail page pointing to its block campaign.
export default function CampaignCallout({ data }) {
  const { project, content, settings, totals, status, daysLeft } = data;
  if (status === "upcoming") return null;
  const open = status === "active";

  return (
    <section style={{ padding: "48px clamp(24px, 8vw, 165px)", background: "#FFFDF9" }}>
      <div className="camp-callout" style={{
        maxWidth: "1590px", margin: "0 auto", background: "#0B1B36", borderRadius: "28px", padding: "40px clamp(24px, 4vw, 56px)",
        display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "40px", alignItems: "center", boxShadow: "var(--shadow-4)",
      }}>
        <div>
          <p style={{ fontFamily: "'Manrope',sans-serif", display: "inline-block", fontSize: "12px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#040617", background: "#F3AF19", borderRadius: "100px", padding: "5px 14px", margin: "0 0 16px" }}>
            {data.content.campaignName || "Block Campaign"}{open ? (daysLeft != null ? ` · ${daysLeft} day${daysLeft === 1 ? "" : "s"} left` : "") : " · Closed"}
          </p>
          <h2 style={{ ...inter, fontSize: "clamp(30px, 3vw, 44px)", fontWeight: 800, letterSpacing: "-1px", lineHeight: 1.05, color: "white", margin: "0 0 14px" }}>
            {content.headline}
          </h2>
          <p style={{ ...inter, fontSize: "17px", lineHeight: 1.6, color: "rgba(255,255,255,0.72)", margin: "0 0 24px", maxWidth: "620px" }}>
            {open
              ? `Give a block for $${settings.price.toLocaleString()} and have your name engraved on the Miconians Legacy Wall. ${totals.claimed.toLocaleString()} block${totals.claimed === 1 ? "" : "s"} given so far.`
              : `${totals.claimed.toLocaleString()} blocks were given. See every donor honoured on the Miconians Legacy Wall.`}
          </p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {open && (
              <a href={`/campaign/${project.slug}`} style={{ ...inter, padding: "14px 26px", borderRadius: "100px", background: "#F3AF19", color: "#040617", fontSize: "15px", fontWeight: 700, textDecoration: "none" }}>
                Donate a Block →
              </a>
            )}
            <a href={`/campaign/${project.slug}/wall`} style={{ ...inter, padding: "14px 26px", borderRadius: "100px", border: "1px solid rgba(255,255,255,0.3)", color: "white", fontSize: "15px", fontWeight: 600, textDecoration: "none" }}>
              View the Miconians Legacy Wall
            </a>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px", transform: "rotate(-2deg)" }}>
          {["Your Name", "", "", "Your Name"].map((n, i) => (
            <EngravedBlock key={i} name={n} variant={n ? "engraved" : "empty"} fontSize={16} />
          ))}
        </div>
      </div>
      <style>{`@media (max-width: 900px) { .camp-callout { grid-template-columns: 1fr !important; } }`}</style>
    </section>
  );
}
