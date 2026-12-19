'use client'
import { useRef, useState, useEffect } from 'react'
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion'

const foundationLogo = "/images/home/the_mico_foundation.png"

const values = [
  { iconKey: 'commitment',   accent: 'ink', title: 'Commitment',        desc: "Loyal to our mission and dedicated to the Foundation's long-term goals." },
  { iconKey: 'truth',        accent: 'gold',  title: 'Truth',             desc: 'Transparent and honest in all our communications and decisions.' },
  { iconKey: 'integrity',    accent: 'ink', title: 'Integrity & Ethics', desc: 'Upholding the highest standards of moral conduct in everything we do.' },
  { iconKey: 'transparency', accent: 'gold',  title: 'Transparency',      desc: 'Open and accountable in how we manage and report on our activities.' },
  { iconKey: 'innovation',   accent: 'ink', title: 'Innovation',        desc: 'Embracing new ideas and approaches to advance our mission.' },
  { iconKey: 'partnership',  accent: 'gold',  title: 'Partnership',       desc: 'Building strong relationships with stakeholders to achieve shared goals.' },
  { iconKey: 'service',      accent: 'ink', title: 'Service',           desc: 'Dedicated to serving our community with excellence and care.' },
  { iconKey: 'respect',      accent: 'gold',  title: 'Respect',           desc: 'Valuing the dignity and worth of every individual we serve.' },
]

// The foundation crest sits in the middle of the row, between the fourth and fifth value.
const LOGO_AT = 4
const items = [
  ...values.slice(0, LOGO_AT),
  { logo: true },
  ...values.slice(LOGO_AT),
]

// Foundation palette: navy ink and gold, alternating card to card
const ACCENTS = {
  ink:  { ring: 'rgba(4,6,23,0.55)',  badgeBg: 'linear-gradient(135deg, #163061 0%, #0B1B36 100%)', badgeIcon: '#F3AF19', glow: 'rgba(4,6,23,0.08)' },
  gold: { ring: 'rgba(243,175,25,0.75)', badgeBg: 'linear-gradient(135deg, #FFE36B 0%, #F3AF19 100%)', badgeIcon: '#040617', glow: 'rgba(243,175,25,0.16)' },
}

const inter = { fontFamily: "'Manrope', sans-serif" }

function ValueIcon({ name, size = 26 }) {
  const c = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  switch (name) {
    case 'commitment':   return <svg {...c}><path d="M12 21s7-3.5 7-9V6l-7-3-7 3v6c0 5.5 7 9 7 9z"/><path d="M9 11.5l2 2 4-4.5"/></svg>
    case 'truth':        return <svg {...c}><circle cx="12" cy="12" r="8.5"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>
    case 'integrity':    return <svg {...c}><path d="M12 4v17"/><path d="M8 21h8"/><path d="M4 7h16"/><path d="M4 7l-2 5h4z"/><path d="M20 7l-2 5h4z"/></svg>
    case 'transparency': return <svg {...c}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>
    case 'innovation':   return <svg {...c}><path d="M9.5 18h5"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.7 10.7c.6.5 1.2 1.3 1.2 2.3h5c0-1 .6-1.8 1.2-2.3A6 6 0 0 0 12 3z"/></svg>
    case 'partnership':  return <svg {...c}><path d="M10 13a4 4 0 0 0 5.7 0l2-2a4 4 0 1 0-5.7-5.7l-1 1"/><path d="M14 11a4 4 0 0 0-5.7 0l-2 2a4 4 0 1 0 5.7 5.7l1-1"/></svg>
    case 'service':      return <svg {...c}><path d="M12 20s-6.5-4.2-8.7-8.4A4.2 4.2 0 0 1 12 6.5a4.2 4.2 0 0 1 8.7 5.1C18.5 15.8 12 20 12 20z"/></svg>
    case 'respect':      return <svg {...c}><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 5.2a3.2 3.2 0 0 1 0 5.6"/><path d="M18.5 19a5.5 5.5 0 0 0-2.6-4.7"/></svg>
    default:             return <svg {...c}><circle cx="12" cy="12" r="8"/></svg>
  }
}

function ValueCard({ value, number }) {
  const a = ACCENTS[value.accent] || ACCENTS.gold
  return (
    <div className="cv-card" style={{ '--cv-ring': a.ring, background: `radial-gradient(circle at 50% 0%, ${a.glow} 0%, rgba(255,255,255,0) 60%), #FFFFFF` }}>
      <span className="cv-number" aria-hidden="true">{number}</span>
      <div className="cv-badge" style={{ background: a.badgeBg, color: a.badgeIcon }}>
        <ValueIcon name={value.iconKey} size={28} />
      </div>
      <p className="cv-title" style={inter}>{value.title}</p>
      <p className="cv-desc" style={inter}>{value.desc}</p>
    </div>
  )
}

function LogoCard() {
  return (
    <div className="cv-logo">
      <img src={foundationLogo} alt="The Mico Foundation" style={{ width: '86%', objectFit: 'contain' }} />
    </div>
  )
}

// Each card fades and rises in the first time it scrolls into view.
function Reveal({ children, reduce }) {
  if (reduce) return <div className="cv-slot">{children}</div>
  return (
    <motion.div
      className="cv-slot"
      initial={{ opacity: 0, y: 28, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export default function CoreValues() {
  const reduce = useReducedMotion()
  const sectionRef = useRef(null)
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const [maxX, setMaxX] = useState(0)

  // How far the row has to travel so the last card ends up fully on screen.
  useEffect(() => {
    function measure() {
      if (!viewportRef.current || !trackRef.current) return
      setMaxX(Math.max(0, trackRef.current.scrollWidth - viewportRef.current.clientWidth))
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (viewportRef.current) ro.observe(viewportRef.current)
    if (trackRef.current) ro.observe(trackRef.current)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [])

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.35 })
  const x = useTransform(smooth, (p) => -p * maxX)

  // Pinned scroll: the section is as tall as the screen plus the distance the row travels.
  // With reduced motion there is no pinning; the row is an ordinary swipeable strip.
  const pinned = !reduce && maxX > 0

  return (
    <section
      ref={sectionRef}
      className={`cv-section${pinned ? ' cv-pinned' : ''}`}
      style={pinned ? { height: `calc(max(100vh, 620px) + ${maxX}px)` } : undefined}
      aria-label="Core values"
    >
      <style>{`
        .cv-section { position: relative; background: #FFFDF9; }
        .cv-stage { display: flex; flex-direction: column; justify-content: center; gap: clamp(28px, 4vh, 48px); min-height: 620px; padding: clamp(40px, 6vh, 72px) 0; }
        .cv-pinned .cv-stage { position: sticky; top: 0; height: 100vh; min-height: 620px; overflow: hidden; }
        .cv-heading { text-align: center; padding: 0 24px; }
        .cv-viewport { width: 100%; }
        .cv-viewport.cv-free { overflow-x: auto; scrollbar-width: none; }
        .cv-viewport.cv-free::-webkit-scrollbar { display: none; }
        .cv-track { display: flex; align-items: center; gap: clamp(14px, 1.6vw, 24px); width: max-content; padding: 14px clamp(24px, 4vw, 64px) 22px; will-change: transform; }
        /* Circular cards: every card is a perfect circle with its content centred inside. */
        .cv-slot { width: clamp(290px, 22vw, 340px); flex-shrink: 0; display: flex; }
        .cv-card, .cv-logo { width: 100%; aspect-ratio: 1 / 1; border-radius: 50%; }
        .cv-card { position: relative; border: 2px solid var(--cv-ring); padding: 0 15%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 10px; overflow: hidden; box-shadow: var(--shadow-2); transition: transform var(--dur-base) var(--ease-standard), box-shadow var(--dur-base) var(--ease-standard); }
        .cv-card:hover { transform: translateY(-5px); box-shadow: var(--shadow-4); }
        .cv-card:hover .cv-badge { transform: scale(1.06); }
        .cv-badge { display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 50%; flex-shrink: 0; margin-bottom: 4px; box-shadow: 0 6px 16px rgba(10,13,18,0.14); transition: transform 0.25s ease; }
        .cv-title { font-size: clamp(20px, 1.5vw, 23px); font-weight: 700; color: #040617; letter-spacing: -0.3px; line-height: 1.25; margin: 0; }
        .cv-desc { font-size: 15px; font-weight: 400; color: #5A5C6B; line-height: 1.5; margin: 0; }
        .cv-number { position: absolute; top: 7%; left: 50%; transform: translateX(-50%); font-family: 'Manrope', sans-serif; font-size: 13px; font-weight: 700; letter-spacing: 0.12em; color: rgba(4,6,23,0.3); }
        .cv-logo { background: #FFFFFF; border: 3px solid #F3AF19; padding: 12%; display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-3); }
        .cv-progress { width: min(360px, 60vw); height: 4px; border-radius: 4px; background: rgba(4,6,23,0.08); margin: 0 auto; overflow: hidden; }
        .cv-progress > span { display: block; height: 100%; width: 100%; transform-origin: left center; background: linear-gradient(90deg, #F3AF19 0%, #F3AF19 100%); }
        .cv-hint { text-align: center; margin: 10px 0 0; font-family: 'Manrope', sans-serif; font-size: 12px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #8A8C99; }
        @media (max-width: 768px) {
          .cv-slot { width: 290px; }
          .cv-desc { font-size: 14px; }
        }
      `}</style>

      <div className="cv-stage">
          <motion.div
            className="cv-heading"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 style={{ ...inter, fontSize: 'clamp(30px, 3vw, 44px)', fontWeight: 600, color: '#040617', letterSpacing: '-0.5px', lineHeight: 1.1, margin: '0 0 10px' }}>
              Core <span style={{ color: '#F3AF19' }}>Values</span>
            </h2>
            <p style={{ ...inter, fontSize: 'clamp(15px, 1vw, 18px)', color: '#6F7181', margin: '0 auto', maxWidth: '620px', lineHeight: 1.6 }}>
              The principles that guide how we lead, serve, and steward The Mico&apos;s legacy.
            </p>
          </motion.div>

          <div>
            <div ref={viewportRef} className={`cv-viewport ${pinned ? '' : 'cv-free'}`}>
              <motion.div ref={trackRef} className="cv-track" style={pinned ? { x } : undefined}>
                {items.map((item, i) => {
                  // Number the values 01-08; the crest is not numbered.
                  const n = item.logo ? null : String(values.indexOf(item) + 1).padStart(2, '0')
                  return (
                    <Reveal key={item.logo ? 'logo' : item.title} reduce={reduce}>
                      {item.logo ? <LogoCard /> : <ValueCard value={item} number={n} />}
                    </Reveal>
                  )
                })}
              </motion.div>
            </div>

            {pinned ? (
              <>
                <div className="cv-progress" role="presentation"><motion.span style={{ scaleX: smooth }} /></div>
                <p className="cv-hint" aria-hidden="true">Keep scrolling</p>
              </>
            ) : null}
          </div>
      </div>
    </section>
  )
}
