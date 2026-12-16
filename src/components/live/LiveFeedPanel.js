"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLiveFeed, describe, timeAgo } from "./useLiveFeed";
import AnimatedNumber from "./AnimatedNumber";

const inter = { fontFamily: "'Manrope', sans-serif" };

/**
 * "Recent supporters" panel with a live indicator. New gifts slide in at the top.
 *  projectId — limit to one project (campaign / project pages); omit for all gifts.
 *  dark      — light-on-dark styling.
 */
export default function LiveFeedPanel({ projectId, slug, title = "Recent supporters", limit = 6, dark = false, emptyText = "Be the first to give this week." }) {
  const feed = useLiveFeed(projectId, { slug });
  const items = (feed?.items || []).slice(0, limit);
  const today = feed?.today || 0;
  const c = dark
    ? { bg: "rgba(255,255,255,0.04)", border: "rgba(255,255,255,0.1)", text: "#FFFFFF", muted: "rgba(255,255,255,0.6)", row: "rgba(255,255,255,0.06)" }
    : { bg: "#FFFDF9", border: "rgba(4,6,23,0.08)", text: "#040617", muted: "#6F7181", row: "#F5F3EE" };

  if (!feed) return null; // nothing until the first load — no layout jump of fake content

  return (
    <div style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: "20px", padding: "20px", boxShadow: dark ? "none" : "var(--shadow-2)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "14px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span className="live-dot" aria-hidden="true" />
          <span style={{ ...inter, fontSize: "17px", fontWeight: 700, color: c.text }}>{title}</span>
          <span style={{ ...inter, fontSize: "11px", fontWeight: 800, letterSpacing: "0.1em", color: "#2F8A45", background: "rgba(94,218,113,0.15)", borderRadius: "100px", padding: "3px 8px" }}>LIVE</span>
        </div>
        {today > 0 && (
          <span style={{ ...inter, fontSize: "14px", color: c.muted }}>
            <strong style={{ color: c.text }}><AnimatedNumber value={today} /></strong> {today === 1 ? "person" : "people"} gave today
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <p style={{ ...inter, fontSize: "15px", color: c.muted, margin: "4px 0 2px" }}>{emptyText}</p>
      ) : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
          <AnimatePresence initial={false}>
            {items.map(it => {
              const d = describe(it);
              return (
                <motion.li key={it.id} layout
                  initial={{ opacity: 0, y: -12, backgroundColor: "rgba(243,175,25,0.35)" }}
                  animate={{ opacity: 1, y: 0, backgroundColor: c.row }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, backgroundColor: { duration: 2.5 } }}
                  style={{ display: "flex", alignItems: "center", gap: "12px", borderRadius: "12px", padding: "10px 12px" }}>
                  <span aria-hidden="true" style={{ fontSize: "20px", flexShrink: 0 }}>{d.icon}</span>
                  <span style={{ ...inter, fontSize: "14px", lineHeight: 1.4, color: c.text, flex: 1, minWidth: 0 }}>
                    <strong>{d.who}</strong> {d.what}
                  </span>
                  <span style={{ ...inter, fontSize: "12px", color: c.muted, whiteSpace: "nowrap" }}>{timeAgo(it.at)}</span>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}

// One-line ticker: "● 3 people gave today · Marcia B. from Kingston just donated…"
// Rotates through the latest gifts every few seconds. Renders nothing if there
// are no recent gifts.
export function LiveTicker({ projectId, style }) {
  const feed = useLiveFeed(projectId);
  const items = (feed?.items || []).slice(0, 5);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI(n => n + 1), 5000);
    return () => clearInterval(t);
  }, [items.length]);
  if (!items.length) return null;
  const it = items[i % items.length];
  const d = describe(it);
  const today = feed.today || 0;
  return (
    <div style={{ ...inter, display: "inline-flex", alignItems: "center", gap: "10px", maxWidth: "100%", boxSizing: "border-box", padding: "8px 16px", borderRadius: "100px", background: "#F5F3EE", border: "1px solid rgba(4,6,23,0.06)", fontSize: "14px", color: "#040617", ...style }}>
      <span className="live-dot" aria-hidden="true" />
      {today > 0 && <span style={{ fontWeight: 700, whiteSpace: "nowrap" }}>{today} gave today</span>}
      {today > 0 && <span aria-hidden="true" style={{ color: "#B0B2BC" }}>·</span>}
      <span style={{ position: "relative", overflow: "hidden", minWidth: 0 }}>
        <AnimatePresence mode="wait">
          <motion.span key={it.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}
            style={{ display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {d.icon} <strong>{d.who}</strong> {d.what} <span style={{ color: "#6F7181" }}>· {timeAgo(it.at)}</span>
          </motion.span>
        </AnimatePresence>
      </span>
    </div>
  );
}
