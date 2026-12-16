import { engraveFont } from "./EngravedBlock";

// A single clay brick for the Wall of Honour, textured with the real brick photo
// (/images/campaign/brick-face.webp). Names are cut in cream lettering with a
// dark carved shadow so they stay readable on the red clay.
//
//  variant: "engraved" — a donor's name
//           "pending"  — paid, name awaiting approval (shimmers)
//           "empty"    — fixed-wall brick waiting to be claimed
//           "filler"   — decorative half-brick at the end of an offset row

const FACE = "url(/images/campaign/brick-face.webp)";

// Deterministic per-brick variation so the wall doesn't look tiled.
function vary(seed = 0) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  const r = x - Math.floor(x);
  return {
    pos: `${Math.round(r * 100)}% ${Math.round(((r * 7) % 1) * 100)}%`,
    shade: (((r * 13) % 1) * 0.22).toFixed(3),
  };
}

function nameSize(name = "", base) {
  const len = name.length;
  if (len <= 12) return base;
  if (len <= 18) return base * 0.86;
  if (len <= 26) return base * 0.74;
  return base * 0.64;
}

export default function Brick({ variant = "engraved", name, caption, seed = 0, fontSize = 16, isNew = false, style, title, className }) {
  const v = vary(seed);
  const base = {
    position: "relative",
    height: "100%",
    minHeight: 0,
    borderRadius: "4px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "4% 7%",
    textAlign: "center",
    overflow: "hidden",
    boxSizing: "border-box",
    userSelect: "none",
  };

  const clay = {
    backgroundImage: `linear-gradient(rgba(30,8,2,${v.shade}), rgba(30,8,2,${v.shade})), linear-gradient(180deg, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.14) 100%), ${FACE}`,
    backgroundSize: "cover, cover, 240% auto",
    backgroundPosition: `center, center, ${v.pos}`,
    backgroundColor: "#9C4A33",
    boxShadow: "inset 0 1px 0 rgba(255,220,200,0.35), inset 0 -2px 0 rgba(40,12,4,0.35), 0 1px 2px rgba(40,20,10,0.35)",
  };

  if (variant === "empty") {
    // A faded clay brick: real brick colour, washed back with mortar so the
    // claimed bricks stand out, plus a dashed edge to say "this one's open".
    return (
      <div title={title} className={className} style={{
        ...base, ...clay,
        backgroundImage: `linear-gradient(rgba(226,214,196,0.62), rgba(226,214,196,0.62)), ${FACE}`,
        backgroundSize: "cover, 240% auto",
        backgroundPosition: `center, ${v.pos}`,
        boxShadow: "inset 0 0 0 1.5px rgba(140,58,34,0.35)",
        ...style,
      }}>
        {caption && <span style={{ position: "relative", fontFamily: "'Manrope',sans-serif", fontSize: Math.max(10, fontSize * 0.68), fontWeight: 700, color: "rgba(110,40,20,0.85)", letterSpacing: "0.08em", textTransform: "uppercase" }}>{caption}</span>}
      </div>
    );
  }

  if (variant === "filler") {
    return <div aria-hidden="true" className={className} style={{ ...base, ...clay, opacity: 0.85, ...style }} />;
  }

  const pending = variant === "pending";
  const text = pending ? "" : (name || "");
  return (
    <div title={title || text} className={`${className || ""}${pending ? " brick-pending" : ""}${isNew ? " brick-new" : ""}`} style={{ ...base, ...clay, ...style }}>
      {text && (
        <span className={engraveFont.className} style={{
          position: "relative",
          fontSize: nameSize(text, fontSize),
          fontWeight: 700,
          lineHeight: 1.12,
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          color: "#FFF1DC",
          textShadow: "0 -1px 0 rgba(40,10,2,0.85), 0 1px 0 rgba(255,210,180,0.25), 0 0 6px rgba(40,10,2,0.35)",
          wordBreak: "break-word",
        }}>{text}</span>
      )}
      {caption && (
        <span style={{
          position: "relative", marginTop: text ? "3%" : 0,
          fontFamily: "'Manrope',sans-serif", fontSize: Math.max(10, fontSize * 0.66), fontWeight: 600,
          letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,236,214,0.9)",
          textShadow: "0 1px 1px rgba(40,10,2,0.6)",
        }}>{caption}</span>
      )}
      {isNew && (
        <span style={{
          position: "absolute", top: "6px", right: "6px", fontFamily: "'Manrope',sans-serif", fontSize: "10px", fontWeight: 800,
          letterSpacing: "0.08em", color: "#040617", background: "#F3AF19", borderRadius: "100px", padding: "2px 7px",
        }}>NEW</span>
      )}
    </div>
  );
}

// Shared keyframes for the wall — render once per page.
export function BrickStyles() {
  return (
    <style>{`
      .brick-pending::after { content: ""; position: absolute; inset: 0; background: linear-gradient(110deg, transparent 30%, rgba(255,230,200,0.28) 50%, transparent 70%); background-size: 250% 100%; animation: brickShimmer 2.8s ease-in-out infinite; }
      .brick-new { box-shadow: 0 0 0 2px #F3AF19, 0 0 18px 4px rgba(243,175,25,0.55) !important; animation: brickGlow 2.4s ease-in-out infinite; }
      @keyframes brickShimmer { 0% { background-position: 120% 0; } 100% { background-position: -120% 0; } }
      @keyframes brickGlow { 0%,100% { box-shadow: 0 0 0 2px #F3AF19, 0 0 10px 2px rgba(243,175,25,0.35); } 50% { box-shadow: 0 0 0 2px #F3AF19, 0 0 22px 6px rgba(243,175,25,0.6); } }
      @media (prefers-reduced-motion: reduce) { .brick-pending::after, .brick-new { animation: none !important; } }
    `}</style>
  );
}
