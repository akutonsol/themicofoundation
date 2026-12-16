// Neutral stand-in shown when a person has no photo yet: their initials on a dark panel.
// Never a stock photo or somebody else's picture.
export default function PortraitPlaceholder({ name, className = "", style = {} }) {
  // The CMS sends a missing name as null, so never assume a string.
  name = String(name ?? "")
  const initials = name
    .replace(/\b(Dr|Mr|Mrs|Ms|Prof|Professor|Colonel|Major|Hon)\b\.?/gi, "")
    .split(/\s+/)
    .map((w) => w.replace(/[^A-Za-z]/g, ""))
    .filter(Boolean)
    .map((w) => w[0].toUpperCase())
    .slice(0, 2)
    .join("");
  return (
    <div
      role="img"
      aria-label={name ? `${name} (photo to be added)` : "Photo to be added"}
      className={className}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(160deg,#1a2236,#0b1020)",
        color: "#FFD900",
        fontFamily: "'Cormorant Garamond', serif",
        fontSize: "3.5rem",
        letterSpacing: "0.04em",
        ...style,
      }}
    >
      {initials}
    </div>
  )
}
