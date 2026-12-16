'use client'
import { motion } from 'framer-motion'

const inter = { fontFamily: "'Manrope', sans-serif" }

const imgSparkle = "/images/home-static/com-sparkle.png"

function ArrowIcon({ size = 20, color = "#040617" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
      <path d="M5 12H19M19 12L13 6M19 12L13 18"
        stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Chevron() {
  return (
    <svg className="wtd-chevron" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M5 2.5L9.5 7L5 11.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const ways = [
  {
    title: "Make a Donation",
    desc:  "Give once or monthly to support our projects, scholarships and community programs, with any amount, by card or in person.",
    href:  "/donate",
    link:  "Donate now",
    accent: "#FFD900",
    tint:   "rgba(255,217,0,0.2)",
    icon: (
      <svg width="46" height="46" viewBox="0 0 40 40" fill="none">
        <rect x="4" y="10" width="32" height="22" rx="4" stroke="#040617" strokeWidth="2"/>
        <path d="M4 16H36" stroke="#040617" strokeWidth="2"/>
        <rect x="8" y="21" width="8" height="4" rx="1.5" fill="#040617"/>
      </svg>
    ),
  },
  {
    title: "Make a Pledge",
    desc:  "Commit to give over time. Plan your giving in installments, monthly, quarterly or annually, and help us sustain long-term projects.",
    href:  "/pledge",
    link:  "Make a pledge",
    accent: "#040617",
    tint:   "rgba(4,6,23,0.08)",
    icon: (
      <svg width="46" height="46" viewBox="0 0 40 40" fill="none">
        <path d="M20 6L24 14L34 15.5L27 22L28.5 32L20 27.5L11.5 32L13 22L6 15.5L16 14L20 6Z" stroke="#040617" strokeWidth="2" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    title: "Make an Endowment",
    desc:  "Establish a named fund that supports the Foundation in perpetuity, a lasting legacy that keeps giving long after it is made.",
    href:  "/endowments",
    link:  "Start an endowment",
    accent: "#1A8C4A",
    tint:   "rgba(26,140,74,0.14)",
    icon: (
      <svg width="46" height="46" viewBox="0 0 40 40" fill="none">
        <circle cx="20" cy="16" r="8" stroke="#040617" strokeWidth="2"/>
        <path d="M20 24V34" stroke="#040617" strokeWidth="2" strokeLinecap="round"/>
        <path d="M14 30H26" stroke="#040617" strokeWidth="2" strokeLinecap="round"/>
        <path d="M17 16L19 18L23 14" stroke="#040617" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
]

export default function WaysToDonate() {
  return (
    <section style={{ backgroundColor: '#FFFDF9', position: 'relative', overflow: 'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
        .wtd-wrap { position: relative; z-index: 1; padding: clamp(56px, 6vw, 88px) clamp(24px, 8vw, 165px); }
        .wtd-head { display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 24px; }
        .wtd-intro { max-width: 440px; border-left: 1px solid #E5E6EB; padding-left: 24px; }
        .wtd-list { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: clamp(40px, 5vw, 64px); }
        .wtd-item { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 8px clamp(20px, 3vw, 48px) 12px; }
        .wtd-item + .wtd-item { border-left: 1px solid #E5E6EB; }
        .wtd-icon { width: 104px; height: 104px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-bottom: 26px; transition: transform var(--dur-base) var(--ease-emphasized); }
        .wtd-item:hover .wtd-icon { transform: translateY(-4px) scale(1.04); }
        .wtd-link { display: inline-flex; align-items: center; gap: 8px; margin-top: 22px; padding-bottom: 6px; border-bottom: 3px solid var(--wtd-accent); font-family: 'Manrope', sans-serif; font-size: 13px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: #040617; text-decoration: none; }
        .wtd-chevron { transition: transform 0.2s ease; }
        .wtd-link:hover .wtd-chevron, .wtd-link:focus-visible .wtd-chevron { transform: translateX(4px); }
        .wtd-link:focus-visible { outline: 2px solid #040617; outline-offset: 4px; }
        .wtd-help { margin-top: clamp(40px, 5vw, 64px); padding: 28px 32px; background: #FFF7CC; border-radius: 24px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 20px; }
        .wtd-btn { display: inline-flex; align-items: center; gap: 10px; background: #040617; color: #FFD900; font-family: 'Manrope', sans-serif; font-size: 15px; font-weight: 600; padding: 12px 24px; border-radius: 14px; text-decoration: none; transition: opacity 0.2s; }
        .wtd-btn:hover { opacity: 0.88; }
        @media (max-width: 1024px) {
          .wtd-list { grid-template-columns: 1fr; }
          .wtd-item { padding: 36px 8px; }
          .wtd-item + .wtd-item { border-left: none; border-top: 1px solid #E5E6EB; }
          .wtd-item:first-child { padding-top: 8px; }
        }
        @media (max-width: 768px) {
          .wtd-head { flex-direction: column; align-items: center; text-align: center; }
          .wtd-intro { border-left: none; padding-left: 0; max-width: 520px; }
          .wtd-help { flex-direction: column; text-align: center; padding: 24px; }
        }
      `}</style>

      {/* Background sparkle */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', backgroundImage: `url('${imgSparkle}')`, backgroundSize: '679px 96px', backgroundRepeat: 'repeat', opacity: 0.06 }} />

      <div className="wtd-wrap">

        {/* Header */}
        <motion.div className="wtd-head" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <div>
            <p style={{ ...inter, fontSize: '18px', fontWeight: 500, color: '#FFD900', backgroundColor: '#040617', display: 'inline-block', padding: '4px 16px', borderRadius: '100px', margin: '0 0 16px', letterSpacing: '0.05em' }}>
              Support Our Mission
            </p>
            <h2 style={{ ...inter, fontSize: 'clamp(3rem,5vw,5rem)', fontWeight: 800, color: '#040617', letterSpacing: '-1px', lineHeight: '96%', margin: 0 }}>
              Ways to<br />Give Back
            </h2>
          </div>
          <div className="wtd-intro">
            <p style={{ ...inter, fontSize: '20px', color: '#6F7181', lineHeight: '1.7', margin: 0 }}>
              Every contribution, large or small, helps us advance education, restore heritage, and build opportunity across Jamaica and the Caribbean.
            </p>
          </div>
        </motion.div>

        {/* The three ways to give */}
        <div className="wtd-list">
          {ways.map((w, i) => (
            <motion.div key={w.title} className="wtd-item"
              initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: i * 0.12 }}>
              <div className="wtd-icon" style={{ background: w.tint }}>{w.icon}</div>
              <h3 style={{ ...inter, fontSize: 'clamp(24px, 2vw, 30px)', fontWeight: 700, color: '#040617', letterSpacing: '-0.4px', lineHeight: 1.2, margin: '0 0 14px' }}>
                {w.title}
              </h3>
              <p style={{ ...inter, fontSize: '17px', color: '#5A5C6B', lineHeight: 1.7, margin: 0, maxWidth: '34ch', flex: 1 }}>
                {w.desc}
              </p>
              <a href={w.href} className="wtd-link" style={{ '--wtd-accent': w.accent }}>
                {w.link}
                <Chevron />
              </a>
            </motion.div>
          ))}
        </div>

        {/* Help note */}
        <motion.div className="wtd-help" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.3 }}>
          <p style={{ ...inter, fontSize: '18px', color: '#040617', margin: 0, fontWeight: 500 }}>
            Not sure which option is right for you?
          </p>
          <a href="/contact" className="wtd-btn">
            Talk to Our Team
            <ArrowIcon size={16} color="#FFD900" />
          </a>
        </motion.div>
      </div>
    </section>
  )
}
