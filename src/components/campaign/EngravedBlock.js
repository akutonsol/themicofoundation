import { Cinzel } from "next/font/google";

// Carved-serif face for engraved names — reads as chiselled stone.
export const engraveFont = Cinzel({ subsets: ["latin"], weight: ["500", "600", "700"], display: "swap" });

// Shrink long names so they stay on the block.
function nameSize(name = "", base) {
  const len = name.length;
  if (len <= 12) return base;
  if (len <= 18) return base * 0.82;
  if (len <= 26) return base * 0.68;
  return base * 0.56;
}

const STONE =
  "radial-gradient(120% 90% at 20% 15%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 55%)," +
  "repeating-radial-gradient(circle at 30% 40%, rgba(80,60,30,0.05) 0 1px, transparent 1px 3px)," +
  "linear-gradient(155deg, #E6D7B8 0%, #D4C09A 48%, #BFA77C 100%)";

/**
 * A single stone block.
 *  variant: "engraved" (a donor's name), "pending" (paid, awaiting approval),
 *           "empty" (fixed-wall block waiting to be claimed), "hero" (large display block)
 */
export default function EngravedBlock({ name, variant = "engraved", fontSize = 15, caption, style, title }) {
  const isEmpty = variant === "empty";
  const isPending = variant === "pending";

  const base = {
    position: "relative",
    aspectRatio: "2 / 1",
    borderRadius: "6px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "6% 8%",
    textAlign: "center",
    overflow: "hidden",
    boxSizing: "border-box",
    userSelect: "none",
  };

  if (isEmpty) {
    return (
      <div title={title} style={{
        ...base,
        background: "repeating-linear-gradient(135deg, rgba(4,6,23,0.025) 0 6px, transparent 6px 12px), #F5F1E8",
        border: "1.5px dashed rgba(122,100,60,0.35)",
        ...style,
      }}>
        {caption && <span style={{ fontFamily: "'Manrope',sans-serif", fontSize: Math.max(10, fontSize * 0.7), color: "rgba(122,100,60,0.65)", letterSpacing: "0.08em", textTransform: "uppercase" }}>{caption}</span>}
      </div>
    );
  }

  const text = isPending ? "" : (name || "");
  return (
    <div title={title || text} style={{
      ...base,
      background: STONE,
      boxShadow:
        "inset 0 2px 0 rgba(255,255,255,0.45), inset 0 -3px 0 rgba(90,68,35,0.28)," +
        "inset 2px 0 0 rgba(255,255,255,0.18), inset -2px 0 0 rgba(90,68,35,0.16)," +
        "0 2px 4px rgba(60,45,20,0.18)",
      opacity: isPending ? 0.55 : 1,
      ...style,
    }}>
      {/* chiselled inset panel */}
      <div aria-hidden style={{
        position: "absolute", inset: "9%", borderRadius: "3px",
        boxShadow: "inset 1px 1px 0 rgba(90,68,35,0.22), inset -1px -1px 0 rgba(255,255,255,0.35)",
        pointerEvents: "none",
      }} />
      {text ? (
        <span className={engraveFont.className} style={{
          position: "relative",
          fontSize: nameSize(text, fontSize),
          fontWeight: 700,
          lineHeight: 1.15,
          letterSpacing: "0.04em",
          color: "rgba(74,54,26,0.82)",
          textShadow: "0 1px 0 rgba(255,255,255,0.45), 0 -1px 0 rgba(60,40,15,0.35)",
          wordBreak: "break-word",
        }}>{text}</span>
      ) : null}
      {caption && (
        <span style={{
          position: "relative", marginTop: text ? "4%" : 0,
          fontFamily: "'Manrope',sans-serif", fontSize: Math.max(9, fontSize * 0.58),
          letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(74,54,26,0.6)",
        }}>{caption}</span>
      )}
    </div>
  );
}
