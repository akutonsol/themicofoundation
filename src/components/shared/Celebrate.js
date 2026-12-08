"use client";
import { useEffect, useMemo, useState } from "react";

const inter = { fontFamily: "'Manrope', sans-serif" };
const COLORS = ["#FFD900", "#5EDA71", "#040617", "#B5532F", "#FFF0A8", "#8FD3FF"];

// One-shot confetti burst over the viewport. Skipped for reduced-motion users.
export function Confetti({ pieces = 90 }) {
  const [show, setShow] = useState(true);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const t0 = setTimeout(() => setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches), 0);
    const t = setTimeout(() => setShow(false), 4200);
    return () => { clearTimeout(t0); clearTimeout(t); };
  }, []);
  const bits = useMemo(() => Array.from({ length: pieces }, (_, i) => {
    const r = n => { const x = Math.sin((i + 1) * n) * 10000; return x - Math.floor(x); };
    return {
      left: r(1.7) * 100, delay: r(2.3) * 0.6, dur: 2.4 + r(3.1) * 1.4, drift: (r(4.7) - 0.5) * 160,
      spin: (r(5.9) - 0.5) * 1080, w: 6 + r(6.1) * 6, h: 8 + r(7.3) * 8, color: COLORS[i % COLORS.length], round: r(8.9) > 0.7,
    };
  }), [pieces]);
  if (!show || reduced) return null;
  return (
    <div aria-hidden="true" style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 9999, overflow: "hidden" }}>
      {bits.map((b, i) => (
        <span key={i} style={{
          position: "absolute", top: "-20px", left: `${b.left}%`, width: b.w, height: b.round ? b.w : b.h,
          background: b.color, borderRadius: b.round ? "50%" : "2px",
          animation: `mfConfetti ${b.dur}s cubic-bezier(.2,.6,.4,1) ${b.delay}s forwards`,
          "--drift": `${b.drift}px`, "--spin": `${b.spin}deg`,
        }} />
      ))}
      <style>{`@keyframes mfConfetti { 0% { transform: translate(0,0) rotate(0); opacity: 1; } 85% { opacity: 1; } 100% { transform: translate(var(--drift), 105vh) rotate(var(--spin)); opacity: 0; } }`}</style>
    </div>
  );
}

// "Share that you gave" — WhatsApp, Facebook, X, plus copy link / native share.
// The message never includes the amount given.
export function ShareGift({ url, text }) {
  const [copied, setCopied] = useState(false);
  const [canNative, setCanNative] = useState(false);
  useEffect(() => { const t = setTimeout(() => setCanNative(typeof navigator !== "undefined" && !!navigator.share), 0); return () => clearTimeout(t); }, []);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(text);
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, bg: "#25D366", color: "#fff" },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, bg: "#1877F2", color: "#fff" },
    { label: "X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}`, bg: "#040617", color: "#fff" },
  ];
  const btn = { ...inter, display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "11px 18px", borderRadius: "100px", fontSize: "15px", fontWeight: 600, textDecoration: "none", border: "none", cursor: "pointer" };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch (_) {}
  };
  return (
    <div style={{ width: "100%", maxWidth: "460px", background: "#F5F3EE", borderRadius: "16px", padding: "18px 20px", textAlign: "center" }}>
      <p style={{ ...inter, fontSize: "16px", fontWeight: 700, color: "#040617", margin: "0 0 4px" }}>Share that you gave 💛</p>
      <p style={{ ...inter, fontSize: "14px", color: "#6F7181", margin: "0 0 14px" }}>Invite friends and family to join you. Your amount is never shared.</p>
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", justifyContent: "center" }}>
        {canNative && (
          <button type="button" onClick={() => navigator.share({ title: "The Mico Foundation", text, url }).catch(() => {})} style={{ ...btn, background: "#FFD900", color: "#040617" }}>Share…</button>
        )}
        {links.map(l => (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" style={{ ...btn, background: l.bg, color: l.color }}>{l.label}</a>
        ))}
        <button type="button" onClick={copy} style={{ ...btn, background: "#FFFDF9", color: "#040617", border: "1px solid #E5E6EB" }}>{copied ? "Link copied ✓" : "Copy link"}</button>
      </div>
    </div>
  );
}
