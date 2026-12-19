"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useLiveFeed, describe, timeAgo } from "./useLiveFeed";

const inter = { fontFamily: "'Manrope', sans-serif" };
const FIRST_DELAY = 15000;   // let the page (and the anniversary popup) settle first
const GAP_MS      = 35000;   // between older "recent" gifts
const SHOW_MS     = 6500;    // how long each pop-up stays
const MAX_OLDER   = 3;       // older gifts shown per visit; brand-new ones always show
const HIDDEN_ON   = ["/studio", "/controlcenter", "/embed", "/mucfa"];

function readSet(key) {
  try { return new Set(JSON.parse(sessionStorage.getItem(key) || "[]")); } catch { return new Set(); }
}
function writeSet(key, set) {
  try { sessionStorage.setItem(key, JSON.stringify([...set].slice(-60))); } catch { /* private mode */ }
}

// Site-wide "Someone just donated" pop-ups, driven only by real donations.
export default function LiveDonationToasts() {
  const pathname = usePathname() || "";
  const hidden = HIDDEN_ON.some(p => pathname.startsWith(p));
  const [off, setOff] = useState(false);
  const feed = useLiveFeed(null, { enabled: !hidden && !off });
  const [current, setCurrent] = useState(null);

  const loadedAt = useRef(0);
  const queue = useRef([]);
  const seen = useRef(null);
  const olderShown = useRef(0);
  const busy = useRef(false);
  const nextAt = useRef(0);

  useEffect(() => {
    loadedAt.current = Date.now();
    nextAt.current = Date.now() + FIRST_DELAY;
    seen.current = readSet("mf_feed_seen");
    olderShown.current = Number(sessionStorage.getItem("mf_feed_older") || 0);
    const t = setTimeout(() => setOff(sessionStorage.getItem("mf_feed_off") === "1"), 0);
    return () => clearTimeout(t);
  }, []);

  // Queue unseen items: brand-new gifts (made after this page loaded) jump the queue.
  useEffect(() => {
    if (!feed?.items || !seen.current) return;
    const queued = new Set(queue.current.map(i => i.id));
    const fresh = [], older = [];
    for (const it of feed.items) {
      if (seen.current.has(it.id) || queued.has(it.id)) continue;
      (Date.parse(it.at) > loadedAt.current - 60000 ? fresh : older).push(it);
    }
    queue.current = [...fresh.map(i => ({ ...i, fresh: true })), ...queue.current, ...older.reverse()];
  }, [feed]);

  // Scheduler.
  useEffect(() => {
    if (hidden || off) return;
    const tick = setInterval(() => {
      if (busy.current || !queue.current.length || document.visibilityState !== "visible") return;
      // Wait while a modal (anniversary popup, donation sheet) is covering the page.
      if (document.querySelector('[data-overlay="true"], [aria-modal="true"]')) return;
      const nextItem = queue.current[0];
      if (!nextItem.fresh && (Date.now() < nextAt.current || olderShown.current >= MAX_OLDER)) return;
      queue.current.shift();
      busy.current = true;
      seen.current.add(nextItem.id);
      writeSet("mf_feed_seen", seen.current);
      if (!nextItem.fresh) {
        olderShown.current += 1;
        try { sessionStorage.setItem("mf_feed_older", String(olderShown.current)); } catch { /* ignore */ }
      }
      setCurrent(nextItem);
      setTimeout(() => {
        setCurrent(null);
        setTimeout(() => { busy.current = false; nextAt.current = Date.now() + GAP_MS; }, 600);
      }, SHOW_MS);
    }, 1000);
    return () => clearInterval(tick);
  }, [hidden, off]);

  const dismiss = () => {
    setCurrent(null);
    setOff(true);
    try { sessionStorage.setItem("mf_feed_off", "1"); } catch { /* ignore */ }
  };

  if (hidden || off) return null;
  const d = current ? describe(current) : null;
  const href = current?.bricks > 0 && current.projectSlug ? `/campaign/${current.projectSlug}`
    : current?.projectSlug ? `/projectdetail/${current.projectSlug}` : "/donate";

  return (
    <div aria-live="polite" className="live-toast-wrap" style={{ position: "fixed", left: "20px", bottom: "20px", zIndex: 900, pointerEvents: "none" }}>
      <AnimatePresence>
        {current && (
          <motion.div key={current.id}
            initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            style={{ pointerEvents: "auto", display: "flex", alignItems: "center", gap: "12px", width: "min(380px, calc(100vw - 40px))", boxSizing: "border-box",
              background: "#FFFDF9", border: "1px solid rgba(4,6,23,0.08)", borderRadius: "14px", padding: "12px 14px 12px 12px",
              boxShadow: "0 12px 32px rgba(4,6,23,0.16), 0 2px 6px rgba(4,6,23,0.08)" }}>
            <div style={{ width: "44px", height: "44px", borderRadius: "12px", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "22px",
              background: current.bricks > 0 ? "#F6E2D8" : "#FFF6C2" }} aria-hidden="true">{d.icon}</div>
            <a href={href} style={{ textDecoration: "none", flex: 1, minWidth: 0 }}>
              <p style={{ ...inter, margin: 0, fontSize: "14px", lineHeight: 1.4, color: "#040617" }}>
                <strong>{d.who}</strong> {d.what}
              </p>
              <p style={{ ...inter, margin: "3px 0 0", fontSize: "12px", color: "#6F7181", display: "flex", alignItems: "center", gap: "6px" }}>
                {current.fresh && <span className="live-dot" style={{ width: "7px", height: "7px" }} aria-hidden="true" />}
                {timeAgo(current.at)} · <span style={{ textDecoration: "underline" }}>Give too</span>
              </p>
            </a>
            <button type="button" onClick={dismiss} aria-label="Hide donation notifications"
              style={{ background: "none", border: "none", cursor: "pointer", padding: "4px", color: "#9CA3AF", alignSelf: "flex-start", lineHeight: 0 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`@media (max-width: 640px) { .live-toast-wrap { left: 12px !important; right: 12px !important; bottom: 12px !important; } }`}</style>
    </div>
  );
}
