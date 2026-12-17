import { engraveFont } from "./EngravedBlock";

const inter = { fontFamily: "'Manrope', sans-serif" };

const CSS = `
  .wh { position:relative; color:#fff; text-align:center; padding:88px clamp(20px,8vw,165px) 80px;
    background:
      radial-gradient(75% 85% at 50% 42%, rgba(28,9,4,0.80) 0%, rgba(28,9,4,0.58) 55%, rgba(28,9,4,0.22) 100%),
      url(/images/campaign/brick-wall.webp) center top / 520px auto repeat;
    box-shadow: inset 0 -14px 24px -12px rgba(0,0,0,0.55); border-bottom:10px solid #C9BCA8; }
  .wh-inner { position:relative; max-width:1100px; margin:0 auto; }
  .wh-plaque { display:inline-block; margin:0 0 24px; padding:10px 24px; font-size:14px; font-weight:700; letter-spacing:.16em; text-transform:uppercase;
    color:#4A2616; background:linear-gradient(160deg,#F3E7CF,#D9C6A0); border-radius:4px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,.7), inset 0 -2px 0 rgba(90,60,30,.35), 0 6px 14px rgba(0,0,0,.35); }
  .wh-title { font-size:clamp(34px, 4.2vw, 56px); font-weight:800; letter-spacing:-.02em; line-height:1; margin:0 0 20px;
    text-shadow:0 3px 0 rgba(60,20,8,.9), 0 10px 28px rgba(0,0,0,.55); }
  .wh-intro { font-size:18px; line-height:1.65; max-width:720px; margin:0 auto; color:rgba(255,244,232,.94); text-shadow:0 1px 8px rgba(0,0,0,.7); }
  .wh-stats { display:flex; justify-content:center; flex-wrap:wrap; gap:8px; margin:36px auto 30px; padding:8px; width:fit-content; max-width:100%;
    box-sizing:border-box; background:#C9BCA8; border-radius:10px; box-shadow:0 18px 40px rgba(0,0,0,.4); }
  .wh-brick { width:250px; max-width:100%; padding:18px 16px; border-radius:4px; box-sizing:border-box;
    background:
      linear-gradient(180deg, rgba(255,255,255,.10), rgba(0,0,0,0) 35%, rgba(0,0,0,.20)),
      url(/images/campaign/brick-face.webp) center / cover, #9C4A33;
    box-shadow: inset 0 1px 0 rgba(255,220,200,.4), inset 0 -3px 0 rgba(40,12,4,.4); }
  .wh-value { font-size:36px; font-weight:700; color:#FFF1DC; line-height:1.15; font-variant-numeric:lining-nums tabular-nums;
    text-shadow:0 -1px 0 rgba(40,10,2,.9), 0 1px 0 rgba(255,210,180,.25), 0 0 8px rgba(40,10,2,.4); }
  .wh-name { margin-top:4px; font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; color:rgba(255,236,214,.92); text-shadow:0 1px 2px rgba(40,10,2,.8); }
  .wh-cta { display:inline-block; padding:18px 34px; border-radius:5px; background:linear-gradient(180deg,#FFC53D,#F3AF19); color:#0B1B36;
    font-size:16px; font-weight:800; text-decoration:none; box-shadow:0 5px 0 #B8860B, 0 14px 26px rgba(0,0,0,.4); transition:transform .12s, box-shadow .12s; }
  .wh-cta:hover { transform:translateY(2px); box-shadow:0 3px 0 #B8860B, 0 10px 20px rgba(0,0,0,.4); }
  @media (max-width:640px) {
    .wh { padding:56px 16px 52px; background-size:auto, 340px auto; }
    .wh-stats { width:100%; flex-direction:column; }
    .wh-brick { width:100%; padding:14px; }
    .wh-cta { padding:16px 20px; }
  }
`;

// Wall of Honour banner: a brick wall, with the title set over it, the campaign
// figures on individual bricks and a brick-shaped call to action.
export default function WallHero({ label, title, intro, stats, ctaHref, ctaLabel }) {
  return (
    <section className="wh">
      <div className="wh-inner">
        <p className={`wh-plaque ${engraveFont.className}`}>{label}</p>
        <h1 className="wh-title" style={inter}>{title}</h1>
        {intro && <p className="wh-intro" style={inter}>{intro}</p>}

        <div className="wh-stats">
          {stats.map(([value, name]) => (
            <div key={name} className="wh-brick">
              <div className={`wh-value ${engraveFont.className}`}>{value}</div>
              <div className="wh-name" style={inter}>{name}</div>
            </div>
          ))}
        </div>

        {ctaHref && <a className="wh-cta" href={ctaHref} style={inter}>{ctaLabel}</a>}
      </div>
      <style>{CSS}</style>
    </section>
  );
}
