"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLiveFeed } from "@/components/live/useLiveFeed";
import AnimatedNumber from "@/components/live/AnimatedNumber";

const inter = { fontFamily: "'Manrope', sans-serif" };

function useCountdown(targetIso) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => { clearTimeout(first); clearInterval(t); };
  }, []);
  if (!targetIso || now == null) return null;
  const ms = Math.max(0, Date.parse(targetIso) - now);
  return {
    days: Math.floor(ms / 86400000),
    hours: Math.floor(ms / 3600000) % 24,
    minutes: Math.floor(ms / 60000) % 60,
    seconds: Math.floor(ms / 1000) % 60,
  };
}

function Countdown({ targetIso, label }) {
  const c = useCountdown(targetIso);
  const units = [["days", "Days"], ["hours", "Hrs"], ["minutes", "Min"], ["seconds", "Sec"]];
  return (
    <div>
      <p style={{ ...inter, fontSize: "13px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.6)", margin: "0 0 10px" }}>{label}</p>
      <div style={{ display: "flex", gap: "10px" }}>
        {units.map(([k, l]) => (
          <div key={k} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "14px", padding: "10px 0", flex: "1 1 0", minWidth: 0, maxWidth: "72px", textAlign: "center" }}>
            <div style={{ ...inter, fontSize: "28px", fontWeight: 700, color: "#F3AF19", fontVariantNumeric: "tabular-nums", lineHeight: 1.1 }}>
              {c ? String(c[k]).padStart(2, "0") : "--"}
            </div>
            <div style={{ ...inter, fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(255,255,255,0.55)" }}>{l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/Jamaica" });
}

export default function CampaignHero({ data, heroImageUrl }) {
  const { project, content, settings, status } = data;
  const fixed = settings.wallMode === "fixed";
  // Live totals: refreshed every 30s so the counters move while people watch.
  const live = useLiveFeed(project.id, { enabled: status !== "upcoming" });
  const totals = live?.campaign ? { ...data.totals, ...live.campaign } : data.totals;
  const remaining = fixed ? Math.max(0, settings.totalBlocks - totals.claimed) : null;
  const milestone = live?.campaign?.milestone || null;
  const today = live?.today || 0;
  const pct = fixed ? Math.min(100, Math.round((totals.claimed / settings.totalBlocks) * 100)) : null;
  const wallHref = `/campaign/${project.slug}/wall`;

  return (
    <section style={{ position: "relative", background: "#0B1B36", color: "white", overflow: "hidden" }}>
      {heroImageUrl && (
        <>
          <img src={heroImageUrl} alt="" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.35 }} />
          <div aria-hidden style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(11,27,54,0.96) 0%, rgba(4,6,23,0.82) 55%, rgba(4,6,23,0.55) 100%)" }} />
        </>
      )}
      <div className="camp-hero" style={{ position: "relative", maxWidth: "1590px", margin: "0 auto", padding: "96px clamp(24px, 8vw, 165px) 96px", display: "grid", gridTemplateColumns: "1.25fr 1fr", gap: "56px", alignItems: "end" }}>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p style={{ ...inter, display: "inline-block", fontSize: "13px", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#040617", background: "#F3AF19", borderRadius: "100px", padding: "6px 16px", margin: "0 0 22px" }}>
            {status === "upcoming" ? "Coming Soon" : status === "active" ? "Campaign Live" : status === "soldOut" ? "Every Block Claimed" : "Campaign Closed"}
          </p>
          <AnimatePresence>
            {milestone && (
              <motion.div initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
                style={{ ...inter, display: "inline-flex", alignItems: "center", gap: "10px", margin: "0 0 18px 10px", padding: "8px 16px", borderRadius: "100px", background: "rgba(94,218,113,0.15)", border: "1px solid rgba(94,218,113,0.5)", color: "#BDF5C7", fontSize: "14px", fontWeight: 700 }}>
                🎉 We just passed {milestone.value.toLocaleString()} bricks!
              </motion.div>
            )}
          </AnimatePresence>
          <h1 className="camp-title" style={{ ...inter, fontSize: "clamp(34px, 4.2vw, 56px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05, margin: "0 0 22px" }}>
            {content.headline}
          </h1>
          {content.subtitle && <p style={{ ...inter, fontSize: "22px", fontWeight: 600, lineHeight: 1.4, color: "#F3AF19", maxWidth: "620px", margin: "-8px 0 18px" }}>{content.subtitle}</p>}
          {content.intro && <p style={{ ...inter, fontSize: "20px", lineHeight: 1.6, color: "rgba(255,255,255,0.78)", maxWidth: "620px", margin: "0 0 32px" }}>{content.intro}</p>}
          <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
            {status === "active" && (
              <a href="#donate-blocks" style={{ ...inter, display: "inline-flex", alignItems: "center", gap: "10px", padding: "16px 28px", borderRadius: "100px", background: "#F3AF19", color: "#040617", fontSize: "16px", fontWeight: 700, textDecoration: "none" }}>
                Donate ${settings.price.toLocaleString()} per Block →
              </a>
            )}
            <a href={wallHref} style={{ ...inter, display: "inline-flex", alignItems: "center", gap: "10px", padding: "16px 28px", borderRadius: "100px", border: "1px solid rgba(255,255,255,0.3)", color: "white", fontSize: "16px", fontWeight: 600, textDecoration: "none" }}>
              View the Miconians Legacy Wall
            </a>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "24px", padding: "28px", backdropFilter: "blur(6px)", display: "flex", flexDirection: "column", gap: "26px" }}>
          {status === "upcoming" && <Countdown targetIso={settings.startsAt} label={`Opens ${fmtDate(settings.startsAt)}`} />}
          {status === "active" && settings.endsAt && <Countdown targetIso={settings.endsAt} label={`Closes ${fmtDate(settings.endsAt)}`} />}
          {(status === "ended" || status === "soldOut") && (
            <p style={{ ...inter, fontSize: "18px", lineHeight: 1.6, color: "rgba(255,255,255,0.85)", margin: 0 }}>
              {status === "soldOut" ? "Every block on the wall has been claimed. " : `This campaign closed on ${fmtDate(settings.endsAt)}. `}
              Thank you to every donor who helped build it.
            </p>
          )}

          {fixed ? (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "10px" }}>
                <span style={{ ...inter, fontSize: "30px", fontWeight: 700, color: "white" }}>
                  <AnimatedNumber value={totals.claimed} /> <span style={{ fontSize: "18px", fontWeight: 500, color: "rgba(255,255,255,0.6)" }}>of {settings.totalBlocks.toLocaleString()} blocks claimed</span>
                </span>
                <span style={{ ...inter, fontSize: "18px", fontWeight: 600, color: "#F3AF19" }}>{pct}%</span>
              </div>
              <div style={{ height: "12px", background: "rgba(255,255,255,0.1)", borderRadius: "100px", overflow: "hidden" }}>
                <motion.div className="bar-shine" initial={{ width: 0 }} animate={{ width: pct + "%" }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  style={{ height: "100%", background: "linear-gradient(90deg,#F3AF19,#FFF0A8)", borderRadius: "100px" }} />
              </div>
              {status === "active" && <p style={{ ...inter, fontSize: "14px", color: "rgba(255,255,255,0.6)", margin: "10px 0 0" }}>{remaining.toLocaleString()} blocks still waiting for a name</p>}
            </div>
          ) : null}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
            {[
              [totals.claimed, "Bricks given", ""],
              [Math.round(totals.raised), "Raised", "$"],
              [totals.donors, "Donors", ""],
            ].map(([v, l, pre]) => (
              <div key={l}>
                <div style={{ ...inter, fontSize: "24px", fontWeight: 700, color: "white" }}><AnimatedNumber value={v} prefix={pre} /></div>
                <div style={{ ...inter, fontSize: "13px", color: "rgba(255,255,255,0.55)" }}>{l}</div>
              </div>
            ))}
          </div>

          {status === "active" && (
            <div style={{ ...inter, display: "flex", alignItems: "center", gap: "10px", fontSize: "14px", color: "rgba(255,255,255,0.75)", borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "18px" }}>
              <span className="live-dot" aria-hidden="true" />
              {today > 0
                ? <span><strong style={{ color: "white" }}>{today.toLocaleString()} {today === 1 ? "person" : "people"}</strong> gave today</span>
                : <span>Live — updates as donations come in</span>}
            </div>
          )}
        </motion.div>
      </div>
      <style>{`
        .camp-hero > * { min-width: 0; }
        @media (max-width: 1024px) { .camp-hero { grid-template-columns: 1fr !important; padding-top: 64px !important; padding-bottom: 64px !important; gap: 36px !important; } }
      `}</style>
    </section>
  );
}
