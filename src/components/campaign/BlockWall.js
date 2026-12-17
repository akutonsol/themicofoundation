"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Brick, { BrickStyles } from "./Brick";

const inter = { fontFamily: "'Manrope', sans-serif" };
const GAP = 6;            // mortar joint, px
const BRICK_RATIO = 2.6;  // width : height

/**
 * engraved:      approved blocks in donation order, one entry per block: { name, isNew }
 * pendingBlocks: paid blocks whose names are awaiting approval
 * totalBlocks:   fixed-mode wall size, or null for an auto-growing wall
 *
 * Laid out in running bond: every other course is shifted half a brick, with
 * decorative half-bricks closing each end — like a real wall.
 */
export default function BlockWall({ engraved, pendingBlocks, totalBlocks, campaignHref, campaignOpen, linkTarget }) {
  const [query, setQuery] = useState("");
  const [width, setWidth] = useState(0);
  const wrapRef = useRef(null);
  const q = query.trim().toLowerCase();

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cells = useMemo(() => {
    const out = engraved.map(e => ({ kind: "engraved", name: e.name, isNew: e.isNew }));
    const pendingShown = totalBlocks != null ? Math.min(pendingBlocks, Math.max(0, totalBlocks - out.length)) : pendingBlocks;
    for (let i = 0; i < pendingShown; i++) out.push({ kind: "pending" });
    if (totalBlocks != null) while (out.length < totalBlocks) out.push({ kind: "empty" });
    return out;
  }, [engraved, pendingBlocks, totalBlocks]);

  // Courses (rows): even rows hold `cols` bricks; odd rows hold `cols - 1`
  // between two half-bricks.
  const cols = width ? Math.max(2, Math.min(9, Math.floor((width + GAP) / (width < 640 ? 150 : 190)))) : 0;
  const courses = useMemo(() => {
    if (!cols) return [];
    const rows = [];
    let i = 0, r = 0;
    while (i < cells.length) {
      const n = r % 2 === 0 ? cols : cols - 1;
      rows.push(cells.slice(i, i + n).map((c, k) => ({ ...c, index: i + k })));
      i += n; r += 1;
    }
    return rows;
  }, [cells, cols]);

  const brickW = cols ? (width - GAP * (cols - 1)) / cols : 0;
  const brickH = brickW / BRICK_RATIO;
  const fontSize = Math.max(13, Math.min(19, brickW / 10));
  const matches = q ? engraved.filter(e => e.name.toLowerCase().includes(q)).length : 0;

  if (cells.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "40px 0 20px" }}>
        <BrickStyles />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: `${GAP}px`, maxWidth: "620px", margin: "0 auto 28px", padding: `${GAP}px`, background: "#CFC3B1", borderRadius: "10px" }}>
          {Array.from({ length: 8 }).map((_, i) => <div key={i} style={{ aspectRatio: BRICK_RATIO }}><Brick variant="empty" /></div>)}
        </div>
        <p style={{ ...inter, fontSize: "20px", color: "#040617", fontWeight: 600, margin: "0 0 8px" }}>The first names are coming soon.</p>
        <p style={{ ...inter, fontSize: "16px", color: "#6F7181", margin: "0 0 22px" }}>Be one of the first donors honoured on this wall.</p>
        {campaignOpen && <a href={campaignHref} target={linkTarget} style={{ ...inter, padding: "14px 26px", borderRadius: "100px", background: "#F3AF19", color: "#040617", fontWeight: 700, textDecoration: "none" }}>Donate a Brick</a>}
      </div>
    );
  }

  return (
    <div>
      <BrickStyles />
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
          {q && <span style={{ ...inter, fontSize: "15px", color: "#6F7181" }}>{matches === 0 ? "No bricks match that name yet." : `${matches} brick${matches === 1 ? "" : "s"} found`}</span>}
        </div>
      )}

      {/* Mortar bed */}
      <div style={{
        padding: width < 640 ? "8px" : "14px", borderRadius: "16px",
        background: "radial-gradient(rgba(0,0,0,0.05) 1px, transparent 1px) 0 0/5px 5px, linear-gradient(180deg,#D8CDBC 0%,#C9BCA8 100%)",
        boxShadow: "inset 0 2px 10px rgba(60,40,20,0.25)",
      }}>
        <div ref={wrapRef} role="list" aria-label="Miconians Legacy Wall" style={{ display: "flex", flexDirection: "column", gap: `${GAP}px` }}>
          {courses.map((row, r) => {
            const odd = r % 2 === 1;
            return (
              <div key={r} style={{ display: "flex", gap: `${GAP}px`, height: `${brickH}px` }}>
                {odd && <div style={{ width: `${(brickW - GAP) / 2}px`, flexShrink: 0 }}><Brick variant="filler" seed={r * 31} /></div>}
                {row.map(c => {
                  const hit = q && c.kind === "engraved" && c.name.toLowerCase().includes(q);
                  const dim = q && !hit;
                  const brick = c.kind === "engraved"
                    ? <Brick name={c.name} isNew={c.isNew} seed={c.index} fontSize={fontSize} />
                    : c.kind === "pending"
                      ? <Brick variant="pending" caption="Being engraved" seed={c.index} fontSize={fontSize} title="A donor's name is being engraved" />
                      : <Brick variant="empty" caption={campaignOpen ? "Claim this brick" : "Unclaimed"} fontSize={fontSize} />;
                  return (
                    <div key={c.index} role="listitem" style={{
                      width: `${brickW}px`, flexShrink: 0,
                      opacity: dim ? 0.25 : 1, transition: "opacity 0.2s, transform 0.2s",
                      transform: hit ? "scale(1.06)" : undefined, zIndex: hit ? 1 : undefined,
                      outline: hit ? "3px solid #F3AF19" : "none", outlineOffset: "2px", borderRadius: "4px",
                    }}>
                      {c.kind === "empty" && campaignOpen
                        ? <a href={campaignHref} target={linkTarget} aria-label="Claim this brick" style={{ display: "block", height: "100%", textDecoration: "none" }}>{brick}</a>
                        : brick}
                    </div>
                  );
                })}
                {odd && row.length === cols - 1 && <div style={{ flex: 1, minWidth: 0 }}><Brick variant="filler" seed={r * 17 + 5} /></div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
