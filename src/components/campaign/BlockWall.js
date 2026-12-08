"use client";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import EngravedBlock from "./EngravedBlock";

const inter = { fontFamily: "'Inter', sans-serif" };

/**
 * engraved:      names in donation order, one entry per block (approved only)
 * pendingBlocks: paid blocks whose names are awaiting approval
 * totalBlocks:   fixed-mode wall size, or null for an auto-growing wall
 */
export default function BlockWall({ engraved, pendingBlocks, totalBlocks, campaignHref, campaignOpen }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const cells = useMemo(() => {
    const out = engraved.map(name => ({ kind: "engraved", name }));
    const pendingShown = totalBlocks != null ? Math.min(pendingBlocks, Math.max(0, totalBlocks - out.length)) : pendingBlocks;
    for (let i = 0; i < pendingShown; i++) out.push({ kind: "pending" });
    if (totalBlocks != null) while (out.length < totalBlocks) out.push({ kind: "empty" });
    return out;
  }, [engraved, pendingBlocks, totalBlocks]);

  const matches = q ? engraved.filter(n => n.toLowerCase().includes(q)).length : 0;

  if (cells.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "40px 0 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px", maxWidth: "560px", margin: "0 auto 28px" }}>
          {Array.from({ length: 8 }).map((_, i) => <EngravedBlock key={i} variant="empty" />)}
        </div>
        <p style={{ ...inter, fontSize: "20px", color: "#040617", fontWeight: 600, margin: "0 0 8px" }}>The first names are coming soon.</p>
        <p style={{ ...inter, fontSize: "16px", color: "#6F7181", margin: "0 0 22px" }}>Be one of the first donors honoured on this wall.</p>
        {campaignOpen && <a href={campaignHref} style={{ ...inter, padding: "14px 26px", borderRadius: "100px", background: "#FFD900", color: "#040617", fontWeight: 700, textDecoration: "none" }}>Donate a Block</a>}
      </div>
    );
  }

  return (
    <div>
      {engraved.length > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap", margin: "0 0 24px" }}>
          <div style={{ position: "relative", flex: "1 1 320px", maxWidth: "460px" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)" }}>
              <circle cx="11" cy="11" r="7" stroke="#6F7181" strokeWidth="2" /><path d="M20 20L16 16" stroke="#6F7181" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a name on the wall"
              aria-label="Find a name on the wall"
              style={{ ...inter, width: "100%", boxSizing: "border-box", padding: "14px 16px 14px 44px", fontSize: "16px", border: "1px solid #E5E6EB", borderRadius: "100px", background: "#FFFDF9", outline: "none", color: "#040617" }} />
          </div>
          {q && <span style={{ ...inter, fontSize: "15px", color: "#6F7181" }}>{matches === 0 ? "No blocks match that name yet." : `${matches} block${matches === 1 ? "" : "s"} found`}</span>}
        </div>
      )}

      <div className="wall-grid" style={{
        display: "grid", gap: "8px",
        gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
        padding: "18px", borderRadius: "20px",
        background: "linear-gradient(180deg,#EDE5D3 0%,#E2D6BC 100%)",
        boxShadow: "inset 0 2px 8px rgba(90,68,35,0.15)",
      }}>
        {cells.map((c, i) => {
          const hit = q && c.kind === "engraved" && c.name.toLowerCase().includes(q);
          const dim = q && !hit;
          const block = c.kind === "engraved"
            ? <EngravedBlock name={c.name} fontSize={15} />
            : c.kind === "pending"
              ? <EngravedBlock variant="pending" caption="Being engraved" fontSize={15} title="A donor's name is being engraved" />
              : <EngravedBlock variant="empty" caption={campaignOpen ? "Claim this block" : "Unclaimed"} fontSize={15} />;
          return (
            <motion.div key={i}
              initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "40px" }}
              transition={{ duration: 0.35, delay: Math.min(i % 24, 12) * 0.02 }}
              style={{
                opacity: dim ? 0.25 : 1, transition: "opacity 0.2s, transform 0.2s",
                transform: hit ? "scale(1.04)" : undefined,
                outline: hit ? "3px solid #FFD900" : "none", outlineOffset: "2px", borderRadius: "6px",
              }}>
              {c.kind === "empty" && campaignOpen
                ? <a href={campaignHref} aria-label="Claim this block" style={{ display: "block", textDecoration: "none" }}>{block}</a>
                : block}
            </motion.div>
          );
        })}
      </div>
      <style>{`@media (max-width: 640px) { .wall-grid { grid-template-columns: repeat(2, 1fr) !important; padding: 10px !important; gap: 6px !important; } }`}</style>
    </div>
  );
}
