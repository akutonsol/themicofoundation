'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { client, urlFor, queries } from '@/sanity/lib/sanity'

// One home section that brings together what used to be three:
// Mission & Vision, Legacy Impact and Community Impact.
// All text, photos and links come from those three Studio documents.

const logo = '/images/home/mico-logo-footer.png'
const campus = '/images/home-static/mico-frontgate.jpg'

// Where each milestone links to, in the order they are entered in Studio.
const MILESTONE_LINKS = [
  { href: 'https://themico.edu.jm', external: true },
  { href: '/year1981', external: false },
  { href: 'https://www.mucfa.org', external: true },
]

const sans = { fontFamily: "'Manrope', sans-serif" }
const serif = { fontFamily: "'Playfair Display', Georgia, serif" }

function Arrow({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function TargetIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="22" cy="26" r="17" stroke="currentColor" strokeWidth="2" />
      <circle cx="22" cy="26" r="10.5" stroke="currentColor" strokeWidth="2" />
      <circle cx="22" cy="26" r="4" fill="currentColor" />
      <path d="M22 26L40 8M34 8h6v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg width="52" height="48" viewBox="0 0 52 48" fill="none" aria-hidden="true">
      <path d="M3 24S12 10 26 10s23 14 23 14-9 14-23 14S3 24 3 24z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="26" cy="24" r="8" stroke="currentColor" strokeWidth="2" />
      <circle cx="26" cy="24" r="3" fill="currentColor" />
    </svg>
  )
}

function CapIcon() {
  return (
    <svg width="58" height="48" viewBox="0 0 58 48" fill="none" aria-hidden="true">
      <path d="M29 6L3 17l26 11 26-11L29 6z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M13 22v11c0 4 7.2 8 16 8s16-4 16-8V22" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M51 19v13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

// "Preserving Legacy. Empowering Futures." -> the last word of the first sentence in gold.
function Headline({ text }) {
  const [first, ...rest] = text.split(/(?<=\.)\s+/)
  const cut = first.lastIndexOf(' ')
  return (
    <h2 className="fs-headline" style={serif}>
      {cut > 0 ? <>{first.slice(0, cut + 1)}<span className="fs-gold">{first.slice(cut + 1)}</span></> : first}
      {rest.length ? <><br />{rest.join(' ')}</> : null}
    </h2>
  )
}

function withFullStop(s) {
  const t = (s || '').trim()
  return t && !/[.!?]$/.test(t) ? `${t}.` : t
}

export default function FoundationStory() {
  const [data, setData] = useState(null)
  const [loaded, setLoaded] = useState(false)
  const [panelOpen, setPanelOpen] = useState(false)

  useEffect(() => {
    client
      .fetch(`{ "mission": ${queries.mission}, "legacy": ${queries.legacyImpact}, "community": ${queries.communityImpact} }`)
      .then(setData)
      .catch((err) => console.error('Error fetching foundation section:', err))
      .finally(() => setLoaded(true))
  }, [])

  useEffect(() => {
    if (!panelOpen) return
    const onKey = (e) => { if (e.key === 'Escape') setPanelOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [panelOpen])

  const mission = data?.mission
  const legacy = data?.legacy
  const community = data?.community

  const headline = legacy?.headline || 'Preserving Legacy. Empowering Futures.'
  const quote = legacy?.bottomQuote || 'Every generation deserves access to educational opportunity.'
  const milestones = (legacy?.stats || []).filter((s) => s?.value)
  const intro = withFullStop(community?.headline)
  const ctaText = (community?.buttonText || 'Join the community').trim()
  const ctaLink = community?.buttonLink || '/community'
  const photos = ['photoLeftTop', 'photoLeftBottom', 'photoRightTop', 'photoRightBottom']
    .map((k) => community?.[k])
    .filter((p) => p?.asset)

  // Pieces of the former Legacy section, kept in the "read more" panel.
  const badge = legacy?.badge || 'What is The Mico Foundation?'
  const paragraph1 = legacy?.paragraph1
  const paragraph2 = legacy?.paragraph2
  const locationBadge = legacy?.locationBadge
  const button1 = { text: legacy?.button1?.text || 'Explore Projects', link: legacy?.button1?.link || '/projects' }
  const button2 = { text: legacy?.button2?.text || 'Become a Donor', link: legacy?.button2?.link || '/donate' }
  const panelImage = legacy?.heroImage ? urlFor(legacy.heroImage).width(1200).url() : null
  const hasPanel = Boolean(paragraph1 || paragraph2)

  return (
    <section className="fs-section" aria-label="About The Mico Foundation">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Manrope:wght@400;500;600;700&display=swap');

        .fs-section { --fs-navy: #0B1F45; --fs-navy-deep: #06142F; --fs-ivory: #FFF9EC; --fs-gold: #F3AF19; --fs-gold-deep: #B8860B; --fs-ink: #040617; --fs-body: #3F4150; --fs-line: #EADFC6;
          display: grid; grid-template-columns: minmax(0, 44fr) minmax(0, 56fr); background: var(--fs-ivory); min-height: 760px; }

        /* Identity panel (navy) */
        .fs-identity { position: relative; overflow: hidden; display: flex; flex-direction: column; color: #FFFFFF;
          background: radial-gradient(120% 80% at 0% 0%, #163066 0%, rgba(22,48,102,0) 60%), linear-gradient(180deg, var(--fs-navy) 0%, var(--fs-navy-deep) 100%);
          padding: clamp(48px, 5vw, 88px) clamp(28px, 4.2vw, 80px) 0; padding-right: calc(clamp(28px, 4.2vw, 80px) + 24px); }
        .fs-identity-inner { position: relative; z-index: 2; display: flex; flex-direction: column; gap: clamp(22px, 2.4vw, 32px); }
        .fs-brand { display: flex; align-items: center; gap: clamp(18px, 2vw, 32px); }
        .fs-brand img { width: clamp(96px, 8vw, 140px); height: auto; display: block; }
        .fs-brand-rule { width: 1px; align-self: stretch; background: rgba(255,255,255,0.28); }
        .fs-heritage { margin: 0; max-width: 190px; font-size: 14px; font-weight: 700; letter-spacing: 0.28em; line-height: 1.75; text-transform: uppercase; }
        .fs-heritage::after { content: ''; display: block; width: 96px; height: 3px; margin-top: 12px; background: var(--fs-gold); border-radius: 2px; }
        .fs-headline { margin: 0; color: #FFFFFF; font-weight: 700; font-size: clamp(38px, 3.05vw, 58px); line-height: 1.08; letter-spacing: -0.5px; }
        .fs-gold { color: var(--fs-gold); }
        .fs-intro { margin: 0; max-width: 560px; font-size: clamp(17px, 1.25vw, 21px); line-height: 1.6; color: rgba(255,255,255,0.86); }
        .fs-cta { display: inline-flex; align-items: center; gap: 14px; width: fit-content; padding: 17px 34px; border-radius: 999px; text-decoration: none; font-size: 17px; font-weight: 700; color: var(--fs-ink);
          background: linear-gradient(135deg, #F8C94A 0%, #F3AF19 100%); box-shadow: 0 12px 28px rgba(243,175,25,0.28); transition: transform var(--dur-base) var(--ease-standard), box-shadow var(--dur-base) var(--ease-standard); }
        .fs-cta:hover { transform: translateY(-2px); box-shadow: 0 16px 34px rgba(243,175,25,0.38); }
        .fs-links { display: flex; flex-wrap: wrap; gap: 10px 26px; }
        .fs-links a { color: rgba(255,255,255,0.82); font-size: 15px; font-weight: 600; text-decoration: none; border-bottom: 1px solid rgba(243,175,25,0.55); padding-bottom: 2px; transition: color 0.2s; }
        .fs-links a:hover { color: var(--fs-gold); }
        .fs-campus { position: relative; z-index: 1; margin: clamp(28px, 3vw, 48px) calc(-1 * clamp(28px, 4.2vw, 80px)) 0; margin-right: calc(-1 * (clamp(28px, 4.2vw, 80px) + 24px)); margin-top: auto; height: clamp(220px, 20vw, 340px); }
        .fs-campus img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 30%; display: block; opacity: 0.42; filter: grayscale(0.35) saturate(0.8);
          -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 55%); mask-image: linear-gradient(to bottom, transparent 0%, #000 55%); }
        .fs-campus::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(11,31,69,0) 0%, rgba(11,31,69,0.55) 100%); mix-blend-mode: multiply; }
        .fs-spacer { flex: 1 1 auto; min-height: 24px; }

        /* Curved edge between navy and ivory */
        .fs-curve { position: absolute; z-index: 3; pointer-events: none; }
        .fs-curve-side { top: 0; right: -1px; height: 100%; width: clamp(40px, 5vw, 110px); }
        .fs-curve-bottom { display: none; left: 0; bottom: -1px; width: 100%; height: 56px; }

        /* Content panel (ivory) */
        .fs-content { container: fs-content / inline-size; display: flex; flex-direction: column; gap: clamp(36px, 3.6vw, 56px); padding: clamp(48px, 5vw, 88px) clamp(28px, 4vw, 80px) clamp(48px, 4.6vw, 80px) clamp(20px, 2vw, 36px); color: var(--fs-ink); }
        .fs-mv { display: grid; grid-template-columns: minmax(0, 1fr) 1px minmax(0, 1fr); gap: clamp(24px, 3vw, 52px); }
        .fs-mv-rule { background: linear-gradient(180deg, rgba(243,175,25,0) 0%, var(--fs-gold) 20%, var(--fs-gold) 80%, rgba(243,175,25,0) 100%); }
        .fs-mv-head { display: flex; align-items: center; gap: 16px; margin-bottom: 18px; color: var(--fs-gold); }
        .fs-mv h3 { margin: 0; font-size: clamp(30px, 2.4vw, 42px); font-weight: 700; color: var(--fs-ink); line-height: 1.1; }
        .fs-mv p { margin: 0; max-width: 48ch; font-size: clamp(16px, 1.05vw, 18px); line-height: 1.7; color: var(--fs-body); }
        .fs-more { align-self: flex-start; display: inline-flex; align-items: center; gap: 10px; margin-top: calc(-1 * clamp(12px, 1.4vw, 24px)); padding: 0; background: none; border: none; cursor: pointer;
          font-size: 13px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--fs-ink); border-bottom: 2px solid var(--fs-gold); padding-bottom: 4px; }
        .fs-more:hover { color: var(--fs-gold-deep); }
        .fs-gallery { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(10px, 1vw, 18px); margin: 0; padding: 0; list-style: none; }
        .fs-gallery li { aspect-ratio: 4 / 3.4; border-radius: 18px; overflow: hidden; box-shadow: 0 10px 24px rgba(4,6,23,0.12); background: var(--fs-line); }
        .fs-gallery img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.5s var(--ease-standard); }
        .fs-gallery li:hover img { transform: scale(1.04); }
        .fs-timeline { display: flex; flex-wrap: wrap; align-items: center; gap: 28px 0; border-top: 1px solid var(--fs-line); padding-top: clamp(28px, 2.6vw, 40px); }
        .fs-milestones { display: flex; margin: 0; padding: 0; list-style: none; }
        .fs-milestones li { padding: 0 clamp(18px, 1.8vw, 32px); border-left: 2px solid var(--fs-gold); }
        .fs-milestones li:first-child { padding-left: 0; border-left: none; }
        .fs-milestone { display: block; text-decoration: none; color: inherit; transition: transform 0.2s; }
        .fs-milestone:hover { transform: translateY(-3px); }
        .fs-milestone:hover .fs-year { color: var(--fs-gold-deep); }
        .fs-year { display: block; font-size: clamp(36px, 3vw, 52px); font-weight: 700; line-height: 1.05; color: var(--fs-ink); transition: color 0.2s; }
        .fs-label { display: block; margin-top: 6px; max-width: 16ch; font-size: clamp(15px, 1vw, 17px); line-height: 1.45; color: #5A5C6B; }
        /* Quote sits on its own row under the milestones, or beside them when the panel is wide enough */
        .fs-quote { flex-basis: 100%; display: flex; align-items: center; gap: 20px; margin: 0; padding-top: 24px; border-top: 1px solid var(--fs-line); color: var(--fs-gold); }
        @container fs-content (min-width: 860px) {
          .fs-timeline { flex-wrap: nowrap; }
          .fs-quote { flex-basis: auto; padding: 0 0 0 clamp(18px, 1.8vw, 32px); border-top: none; border-left: 2px solid var(--fs-gold); }
        }
        .fs-quote svg { flex-shrink: 0; }
        .fs-quote p { margin: 0; max-width: 22ch; font-size: clamp(17px, 1.2vw, 20px); font-weight: 700; line-height: 1.45; color: var(--fs-ink); }

        /* Tablet and small laptop: identity panel on top, content below */
        @media (max-width: 1199px) {
          .fs-section { grid-template-columns: 1fr; min-height: 0; }
          .fs-identity { padding: clamp(44px, 7vw, 64px) clamp(24px, 6vw, 56px) 0; }
          .fs-campus { margin-left: calc(-1 * clamp(24px, 6vw, 56px)); margin-right: calc(-1 * clamp(24px, 6vw, 56px)); height: clamp(200px, 30vw, 280px); }
          .fs-curve-side { display: none; }
          .fs-curve-bottom { display: block; }
          .fs-content { padding: clamp(40px, 6vw, 64px) clamp(24px, 6vw, 56px) clamp(48px, 7vw, 72px); }
        }

        /* Phones: everything stacks */
        @media (max-width: 768px) {
          .fs-brand img { width: 92px; }
          .fs-heritage { font-size: 12px; }
          .fs-headline { font-size: 38px; }
          .fs-cta { width: 100%; justify-content: center; }
          .fs-mv { grid-template-columns: 1fr; gap: 36px; }
          .fs-mv-rule { height: 1px; background: linear-gradient(90deg, rgba(243,175,25,0) 0%, var(--fs-gold) 20%, var(--fs-gold) 80%, rgba(243,175,25,0) 100%); }
          .fs-mv h3 { font-size: 30px; }
          .fs-gallery { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .fs-milestones { flex-direction: column; gap: 0; width: 100%; }
          .fs-milestones li, .fs-milestones li:first-child { position: relative; padding: 0 0 26px 28px; border-left: 2px solid var(--fs-gold); }
          .fs-milestones li:last-child { padding-bottom: 0; border-left-color: transparent; }
          .fs-milestones li::before { content: ''; position: absolute; left: -7px; top: 10px; width: 12px; height: 12px; border-radius: 50%; background: var(--fs-gold); box-shadow: 0 0 0 4px var(--fs-ivory); }
          .fs-label { max-width: none; }
          .fs-year { font-size: 38px; }
          .fs-panel-img { float: none !important; margin-right: 0 !important; }
        }
      `}</style>

      {/* ── Identity panel ── */}
      <div className="fs-identity">
        <motion.div
          className="fs-identity-inner"
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.7 }}
        >
          <div className="fs-brand">
            <img src={logo} alt="The Mico Foundation" />
            <span className="fs-brand-rule" aria-hidden="true" />
            <p className="fs-heritage" style={sans}>Rooted in Jamaican Heritage</p>
          </div>

          {loaded ? <Headline text={headline} /> : <h2 className="fs-headline" style={serif}>&nbsp;</h2>}

          {intro ? <p className="fs-intro" style={sans}>{intro}</p> : null}

          {loaded ? (
            <Link href={ctaLink} className="fs-cta" style={sans}>
              {ctaText}
              <Arrow />
            </Link>
          ) : null}

          <nav className="fs-links" aria-label="More about the Foundation" style={sans}>
            <Link href="/about">Read Our Story</Link>
            <Link href="/endowments">Endowments</Link>
            <Link href={button2.link}>{button2.text}</Link>
          </nav>
        </motion.div>

        <div className="fs-spacer" />
        <div className="fs-campus" aria-hidden="true">
          <img src={campus} alt="" loading="lazy" />
        </div>

        <svg className="fs-curve fs-curve-side" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M100,0 L88,0 C62,30 30,62 0,100 L100,100 Z" fill="#FFF9EC" />
          <path d="M88,0 C62,30 30,62 0,100" fill="none" stroke="#F3AF19" strokeWidth="4" vectorEffect="non-scaling-stroke" />
        </svg>
        <svg className="fs-curve fs-curve-bottom" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,100 L0,88 C30,62 62,30 100,8 L100,100 Z" fill="#FFF9EC" />
          <path d="M0,88 C30,62 62,30 100,8" fill="none" stroke="#F3AF19" strokeWidth="4" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>

      {/* ── Content panel ── */}
      <div className="fs-content" style={sans}>
        {mission?.missionStatement || mission?.visionStatement ? (
          <motion.div
            className="fs-mv"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
          >
            <div>
              <div className="fs-mv-head"><TargetIcon /><h3 style={serif}>Our Mission</h3></div>
              <p>{mission.missionStatement}</p>
            </div>
            <span className="fs-mv-rule" aria-hidden="true" />
            <div>
              <div className="fs-mv-head"><EyeIcon /><h3 style={serif}>Our Vision</h3></div>
              <p>{mission.visionStatement}</p>
            </div>
          </motion.div>
        ) : null}

        {hasPanel ? (
          <button type="button" className="fs-more" onClick={() => setPanelOpen(true)} aria-haspopup="dialog">
            {badge}
            <Arrow size={15} />
          </button>
        ) : null}

        {photos.length ? (
          <motion.ul
            className="fs-gallery"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.1 }}
          >
            {photos.map((p, i) => (
              <li key={i}>
                <img src={urlFor(p).width(640).url()} alt="Mico Foundation community event" loading="lazy" />
              </li>
            ))}
          </motion.ul>
        ) : null}

        {milestones.length || quote ? (
          <div className="fs-timeline">
            {milestones.length ? (
              <ol className="fs-milestones" aria-label="Milestones">
                {milestones.map((m, i) => {
                  const link = MILESTONE_LINKS[i]
                  const inner = (
                    <>
                      <span className="fs-year" style={serif}>{m.value}</span>
                      <span className="fs-label">{(m.label || '').trim()}</span>
                    </>
                  )
                  return (
                    <li key={m._key || i}>
                      {!link ? <div className="fs-milestone">{inner}</div>
                        : link.external
                          ? <a className="fs-milestone" href={link.href} target="_blank" rel="noopener noreferrer">{inner}</a>
                          : <Link className="fs-milestone" href={link.href}>{inner}</Link>}
                    </li>
                  )
                })}
              </ol>
            ) : null}
            {loaded ? (
              <blockquote className="fs-quote">
                <CapIcon />
                <p>{quote}</p>
              </blockquote>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* "What is The Mico Foundation?" panel (carried over from the former Legacy section) */}
      <AnimatePresence>
        {panelOpen && (
          <>
            <motion.div
              key="fs-backdrop"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setPanelOpen(false)}
              style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(4,6,23,0.55)', zIndex: 9998, backdropFilter: 'blur(4px)', cursor: 'pointer' }}
            />
            <motion.div
              key="fs-panel"
              role="dialog" aria-modal="true" aria-label={badge}
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 9999, backgroundColor: '#0B1F45', borderRadius: '28px 28px 0 0', height: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 -32px 80px rgba(0,0,0,0.5)' }}
            >
              <button
                type="button" onClick={() => setPanelOpen(false)} aria-label="Close"
                style={{ position: 'absolute', top: '20px', right: '24px', zIndex: 10, width: '44px', height: '44px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.85)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
              </button>

              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', justifyContent: 'center', padding: '48px 5% 60px' }}>
                <div style={{ width: '100%', maxWidth: '1100px', ...sans }}>
                  <p style={{ margin: '0 0 14px', fontSize: '12px', fontWeight: 700, color: '#F3AF19', letterSpacing: '0.18em', textTransform: 'uppercase' }}>{badge}</p>
                  <h3 style={{ ...serif, fontSize: 'clamp(2rem,3.2vw,2.9rem)', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.1, margin: '0 0 28px' }}>{headline}</h3>
                  <div style={{ height: '1px', backgroundColor: 'rgba(255,255,255,0.12)', marginBottom: '32px' }} />

                  {panelImage ? (
                    <div className="fs-panel-img" style={{ float: 'left', width: 'min(440px, 100%)', marginRight: '44px', marginBottom: '24px', borderRadius: '20px', overflow: 'hidden', aspectRatio: '4/3', background: '#06142F', position: 'relative' }}>
                      <img src={panelImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      {locationBadge ? (
                        <span style={{ position: 'absolute', left: '20px', bottom: '18px', fontSize: '11px', fontWeight: 700, color: '#F3AF19', letterSpacing: '0.16em', textTransform: 'uppercase' }}>{locationBadge}</span>
                      ) : null}
                    </div>
                  ) : null}

                  {paragraph1 ? <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.85)', lineHeight: 1.85, margin: '0 0 22px' }}>{paragraph1}</p> : null}
                  {paragraph2 ? <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.85, margin: '0 0 28px' }}>{paragraph2}</p> : null}

                  <div style={{ clear: 'both' }} />

                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', paddingTop: '8px' }}>
                    <Link href={button1.link} onClick={() => setPanelOpen(false)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', backgroundColor: '#F3AF19', color: '#040617', fontSize: '15px', fontWeight: 700, padding: '14px 28px', borderRadius: '999px', textDecoration: 'none' }}>
                      {button1.text}
                      <Arrow size={15} />
                    </Link>
                    <Link href={button2.link} onClick={() => setPanelOpen(false)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', border: '1px solid rgba(255,255,255,0.25)', color: 'rgba(255,255,255,0.85)', fontSize: '15px', fontWeight: 600, padding: '14px 26px', borderRadius: '999px', textDecoration: 'none' }}>
                      {button2.text}
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  )
}
