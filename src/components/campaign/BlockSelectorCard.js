"use client";
import EngravedBlock, { engraveFont } from "./EngravedBlock";

const inter = { fontFamily: "'Manrope', sans-serif" };
const QUICK_PICKS = [1, 3, 5, 10];

function StepButton({ onClick, disabled, label, children }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label}
      style={{
        width: "52px", height: "52px", borderRadius: "14px", border: "1.5px solid #040617",
        background: disabled ? "#F1EFEA" : "#FFFDF9", color: "#040617", cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.35 : 1, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        transition: "transform 0.15s, background 0.15s",
      }}>
      {children}
    </button>
  );
}

/**
 * The left-hand "product" panel in block mode: block image, quantity stepper,
 * running total, anonymous option and a live preview of the engraved name.
 */
// Default product image: a real clay brick (transparent PNG) with the donor's
// name carved into its front face. Face bounds were measured on
// /images/campaign/brick.png (958×620): x 15%–97%, y 12%–92%, tilted ~-2°.
// Name size is a share of the brick width (cqw), so it scales with the brick on
// every screen. It also shrinks until the longest word fits on one line, so a
// name only ever wraps between words.
const ENGRAVE_BASE = 8.5;   // cqw for a short name (about 40px on the desktop brick)
const ENGRAVE_ROOM = 62;    // cqw of usable width across the brick face
const ENGRAVE_CHAR = 0.86;  // average Cinzel capital width plus letter spacing, in em

function BrickWithName({ name }) {
  const text = name || "";
  const len = text.length;
  const scale = len <= 12 ? 1 : len <= 18 ? 0.82 : len <= 26 ? 0.68 : 0.56;
  const longest = Math.max(1, ...text.split(/\s+/).map(w => w.length));
  const size = Math.min(ENGRAVE_BASE * scale, ENGRAVE_ROOM / (longest * ENGRAVE_CHAR));
  return (
    <div style={{ position: "relative", width: "100%", aspectRatio: "958 / 620", containerType: "inline-size" }}>
      <img src="/images/campaign/brick.webp" alt="A Buxton Building brick" width={958} height={620}
        style={{ width: "100%", height: "100%", display: "block", filter: "drop-shadow(0 18px 22px rgba(60,30,15,0.28))" }} />
      <div aria-hidden="true" style={{
        position: "absolute", left: "17%", width: "78%", top: "14%", height: "76%",
        display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
        transform: "rotate(-2deg)", padding: "0 6%", boxSizing: "border-box",
      }}>
        <span className={engraveFont.className} style={{
          fontSize: `${size.toFixed(2)}cqw`, fontWeight: 700, letterSpacing: "0.06em",
          textTransform: "uppercase", lineHeight: 1.15, overflowWrap: "break-word",
          color: "rgba(58,22,12,0.82)",
          textShadow: "0 1px 0 rgba(255,215,190,0.35), 0 -1px 1px rgba(0,0,0,0.45)",
          mixBlendMode: "multiply",
        }}>{name}</span>
      </div>
    </div>
  );
}

export default function BlockSelectorCard({ campaign, blocks, setBlocks, max, anonymous, setAnonymous, engravingName, locked, mobile, display = false }) {
  const set = n => { if (!locked) setBlocks(Math.max(1, Math.min(max, Math.floor(n) || 1))); };
  const total = blocks * campaign.price;
  const picks = QUICK_PICKS.filter(n => n <= max);

  return (
    <div style={{
      backgroundColor: "#FFFDF9", border: "1px solid rgba(4,6,23,0.07)", borderRadius: "20px",
      padding: mobile ? "16px" : "20px", display: "flex", flexDirection: "column", gap: mobile ? "20px" : "24px",
      boxShadow: "var(--shadow-2)", width: "100%", boxSizing: "border-box", alignSelf: "start",
    }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
        <div>
          <p style={{ ...inter, fontSize: "13px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#8A6D1F", margin: "0 0 4px" }}>{campaign.campaignName || "Block Campaign"}</p>
          <p style={{ ...inter, fontSize: mobile ? "24px" : "30px", fontWeight: 600, color: "#040617", letterSpacing: "-0.32px", lineHeight: 1.2, margin: 0 }}>{campaign.title}</p>
        </div>
        {campaign.remaining != null && (
          <span style={{ ...inter, fontSize: "13px", fontWeight: 600, color: "#040617", background: "#FFF0A8", borderRadius: "100px", padding: "6px 12px", whiteSpace: "nowrap" }}>
            {campaign.remaining.toLocaleString()} left
          </span>
        )}
      </div>

      {/* Block visual — the "product image" */}
      <div style={{
        borderRadius: "14px", overflow: "hidden", position: "relative",
        background: "linear-gradient(180deg,#F5F1E8 0%,#EDE5D3 100%)",
        padding: campaign.blockImageUrl ? 0 : (mobile ? "24px 16px" : "36px 40px"),
        aspectRatio: campaign.blockImageUrl ? "16/10" : undefined,
      }}>
        {campaign.blockImageUrl ? (
          <img src={campaign.blockImageUrl} alt="A Buxton Building block" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        ) : (
          <BrickWithName name={engravingName} />
        )}
        {campaign.blockImageUrl && (
          <div style={{ position: "absolute", left: "50%", bottom: "16px", transform: "translateX(-50%)", width: mobile ? "70%" : "56%" }}>
            <EngravedBlock name={engravingName} fontSize={mobile ? 16 : 22} style={{ boxShadow: "var(--shadow-4)" }} />
          </div>
        )}
      </div>
      <p style={{ ...inter, fontSize: "14px", color: "#6F7181", margin: "-8px 0 0", textAlign: "center" }}>
        Preview — your name as it will be engraved on {blocks === 1 ? "your block" : `each of your ${blocks} blocks`}.
      </p>

      {/* Price */}
      <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
        <span style={{ ...inter, fontSize: mobile ? "28px" : "34px", fontWeight: 700, color: "#040617" }}>${campaign.price.toLocaleString()}</span>
        <span style={{ ...inter, fontSize: "17px", color: "#6F7181" }}>per block</span>
      </div>

      {/* Everything below is hidden when the card is shown as a read-only display (the Wix widget). */}
      {!display && (<>
      {/* Quantity */}
      <div>
        <label htmlFor="block-qty" style={{ ...inter, fontSize: "16px", fontWeight: 600, color: "#040617", display: "block", marginBottom: "10px" }}>How many blocks would you like to give?</label>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <StepButton label="One fewer block" onClick={() => set(blocks - 1)} disabled={locked || blocks <= 1}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 12H19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
          </StepButton>
          <input id="block-qty" type="text" inputMode="numeric" value={blocks} disabled={locked}
            onChange={e => set(e.target.value.replace(/\D/g, ""))}
            style={{ ...inter, width: "84px", height: "52px", textAlign: "center", fontSize: "24px", fontWeight: 700, color: "#040617", border: "1.5px solid #F3AF19", borderRadius: "14px", background: "#FFFBE6", outline: "none", boxSizing: "border-box" }} />
          <StepButton label="One more block" onClick={() => set(blocks + 1)} disabled={locked || blocks >= max}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
          </StepButton>
          {!mobile && picks.length > 1 && (
            <div style={{ display: "flex", gap: "8px", marginLeft: "auto" }}>
              {picks.map(n => (
                <button key={n} type="button" onClick={() => set(n)} disabled={locked}
                  style={{ ...inter, padding: "8px 14px", borderRadius: "100px", border: "1px solid " + (blocks === n ? "#0B1B36" : "#E5E6EB"), background: blocks === n ? "#0B1B36" : "transparent", color: blocks === n ? "#F3AF19" : "#040617", fontSize: "14px", fontWeight: 600, cursor: locked ? "not-allowed" : "pointer" }}>
                  {n}
                </button>
              ))}
            </div>
          )}
        </div>
        {blocks >= max && (
          <p style={{ ...inter, fontSize: "13px", color: "#6F7181", margin: "8px 0 0" }}>
            {campaign.remaining != null && campaign.remaining <= (campaign.maxPerGift || 50)
              ? `Only ${campaign.remaining} block${campaign.remaining === 1 ? "" : "s"} left on the wall.`
              : `Up to ${max} blocks per donation — for more, please contact the Foundation.`}
          </p>
        )}
      </div>

      {/* Total */}
      <div style={{ background: "#0B1B36", borderRadius: "14px", padding: mobile ? "16px 18px" : "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
        <span style={{ ...inter, fontSize: "16px", color: "rgba(255,255,255,0.75)" }}>
          {blocks} block{blocks === 1 ? "" : "s"} × ${campaign.price.toLocaleString()}
        </span>
        <span style={{ ...inter, fontSize: mobile ? "26px" : "30px", fontWeight: 700, color: "#F3AF19" }}>${total.toLocaleString()}</span>
      </div>

      {/* The name is shown only if the donor chooses it. */}
      <label style={{ display: "flex", alignItems: "flex-start", gap: "12px", cursor: locked ? "not-allowed" : "pointer", background: "#FFFBE6", border: "1.5px solid #F3AF19", borderRadius: "14px", padding: "14px 16px" }}>
        <input type="checkbox" checked={!anonymous} disabled={locked} onChange={e => setAnonymous(!e.target.checked)}
          style={{ width: "20px", height: "20px", accentColor: "#040617", marginTop: "2px", flexShrink: 0 }} />
        <span style={{ ...inter, fontSize: "15px", color: "#040617", lineHeight: 1.5 }}>
          <strong>Engrave my name</strong> on the Miconians Legacy Wall
          <span style={{ display: "block", color: "#6F7181", fontSize: "14px" }}>Leave unticked to show as Anonymous. Your receipt will still be issued in your name.</span>
        </span>
      </label>

      <a href={campaign.wallHref} style={{ ...inter, fontSize: "15px", fontWeight: 600, color: "#040617", textDecoration: "underline", alignSelf: "flex-start" }}>
        View the Miconians Legacy Wall →
      </a>
      </>)}
    </div>
  );
}
