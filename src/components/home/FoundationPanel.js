'use client'
import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'

// "What is The Mico Foundation?" pop-up, opened from the home foundation section.
// The full description comes from the Legacy Impact document in Studio
// (Paragraph 1 and Paragraph 2) and is shown in full. The three responsibility
// summaries on the right are short labels for parts of that same text.

const campus = '/images/home-static/mico-frontgate.jpg'
const sans = { fontFamily: "'Manrope', sans-serif" }
const serif = { fontFamily: "'Playfair Display', Georgia, serif" }

const RESPONSIBILITIES = [
  {
    icon: 'scales',
    title: 'Financial Stewardship',
    text: 'Provides the legal and financial framework that distinguishes public funds from privately generated resources.',
  },
  {
    icon: 'growth',
    title: 'Resource Generation',
    text: 'Administers income from commercial enterprises, consultancy services, facility rentals, technological innovation, research, and professional expertise.',
  },
  {
    icon: 'care',
    title: 'Philanthropic Trust',
    text: 'Receives and manages alumni contributions, donor endowments, charitable gifts, and enterprise surpluses with integrity, ensuring that every contribution is applied to its designated purpose.',
  },
]

const HIGHLIGHT = 'continued growth and sustainability'

function Icon({ name }) {
  const p = { width: 34, height: 34, viewBox: '0 0 32 32', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }
  if (name === 'scales') return (
    <svg {...p}><path d="M16 5v22M10 27h12M6 9h20M16 5l-1.5 4h3z" /><path d="M8 9l-4 8a4 4 0 0 0 8 0zM24 9l-4 8a4 4 0 0 0 8 0z" /></svg>
  )
  if (name === 'growth') return (
    <svg {...p}><path d="M4 27h24" /><path d="M7 27v-6h4v6M14 27v-9h4v9M21 27v-13h4v13" /><path d="M6 15l7-6 4 3 9-7M21 5h5v5" /></svg>
  )
  return (
    <svg {...p}><path d="M16 14.5s-5-3.2-5-6.6A2.9 2.9 0 0 1 16 6.2a2.9 2.9 0 0 1 5 1.7c0 3.4-5 6.6-5 6.6z" /><path d="M3 20h5l4 2h6a2 2 0 0 1 0 4h-6" /><path d="M18 24h6l5-4.2a1.9 1.9 0 0 0-2.6-2.7L22 20" /><path d="M3 27h3" /></svg>
  )
}

// Line drawing of the historic clock tower building, used in the closing banner.
function ClockTower() {
  return (
    <svg width="132" height="116" viewBox="0 0 120 106" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M60 18V4M60 4h8l-2 3 2 3h-8" />
      <path d="M44 32l16-14 16 14z" />
      <rect x="47" y="32" width="26" height="68" />
      <circle cx="60" cy="46" r="6.5" /><path d="M60 42.5V46l2.5 1.5" />
      <rect x="55" y="60" width="10" height="14" rx="5" />
      <path d="M54 100V90a6 6 0 0 1 12 0v10" />
      <path d="M8 64l4-6h35M73 58h35l4 6" />
      <rect x="10" y="64" width="37" height="36" /><rect x="73" y="64" width="37" height="36" />
      <rect x="17" y="72" width="6" height="11" rx="3" /><rect x="31" y="72" width="6" height="11" rx="3" />
      <rect x="83" y="72" width="6" height="11" rx="3" /><rect x="97" y="72" width="6" height="11" rx="3" />
      <path d="M2 100h116" />
    </svg>
  )
}

// Studio text uses blank lines (and in one field double spaces) between paragraphs.
function toParagraphs(...fields) {
  return fields
    .filter(Boolean)
    .flatMap((f) => f.split(/\n\s*\n|\s{2,}/))
    .map((p) => p.trim())
    .filter(Boolean)
}

// "The Mico Foundation was ..." -> name in bold, rest of the paragraph unchanged.
function LeadParagraph({ text }) {
  const name = 'The Mico Foundation'
  if (!text.startsWith(name)) return <p>{text}</p>
  return <p><strong className="fp-lead">{name}</strong>{text.slice(name.length)}</p>
}

function Statement({ text }) {
  const i = text.indexOf(HIGHLIGHT)
  if (i < 0) return <>{text}</>
  return <>{text.slice(0, i)}<span className="fp-gold-text">{HIGHLIGHT}</span>{text.slice(i + HIGHLIGHT.length)}</>
}

export default function FoundationPanel({ badge, headline, paragraph1, paragraph2, image, locationBadge, button1, button2, onClose }) {
  const closeRef = useRef(null)

  // Focus the close button while open, lock the page behind, and give focus back afterwards.
  useEffect(() => {
    const previous = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      if (previous && typeof previous.focus === 'function') previous.focus()
    }
  }, [])

  const paragraphs = toParagraphs(paragraph1, paragraph2)
  const intro = paragraphs.slice(0, 2)
  const more = paragraphs.slice(2)
  const half = Math.ceil(more.length / 2)

  // The closing banner quotes the first sentence of the partnership paragraph.
  const partnership = paragraphs.find((p) => /enduring partnership/i.test(p))
  const statement = partnership?.match(/^.*?\.(?=\s|$)/)?.[0]

  const [first, ...rest] = (headline || '').split(/(?<=\.)\s+/)

  return (
    <>
      <motion.div
        key="fp-backdrop"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="fp-backdrop"
      />
      <motion.div
        key="fp-sheet"
        role="dialog" aria-modal="true" aria-labelledby="fp-title"
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 260 }}
        className="fp-sheet"
        style={sans}
      >
        <style>{`
          .fp-backdrop { position: fixed; inset: 0; z-index: 9998; background: rgba(7,23,47,0.6); backdrop-filter: blur(4px); cursor: pointer; }
          .fp-sheet { --fp-navy: #0B2144; --fp-navy-deep: #07172F; --fp-gold: #D9A62E; --fp-gold-2: #F0BD48; --fp-ivory: #FAF8F2; --fp-body: #17233A; --fp-muted: #687386; --fp-line: #E5DFD1;
            position: fixed; left: 0; right: 0; bottom: 0; z-index: 9999; height: 92vh; display: flex; flex-direction: column; overflow: hidden;
            background: var(--fp-ivory); border-radius: 28px 28px 0 0; box-shadow: 0 -32px 80px rgba(0,0,0,0.45); }
          .fp-close { position: absolute; top: 18px; right: 22px; z-index: 20; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer;
            background: var(--fp-navy); border: 1px solid rgba(255,255,255,0.3); color: #FFFFFF; box-shadow: 0 6px 18px rgba(7,23,47,0.25); transition: background 0.2s; }
          .fp-close:hover { background: var(--fp-navy-deep); }
          .fp-close:focus-visible { outline: 2px solid var(--fp-gold-2); outline-offset: 2px; }
          .fp-scroll { flex: 1; overflow-y: auto; overscroll-behavior: contain; }
          .fp-wrap { max-width: 1500px; margin: 0 auto; padding: 0 clamp(20px, 5.5vw, 88px); }

          /* Hero */
          .fp-hero { position: relative; overflow: hidden; color: #FFFFFF;
            background: radial-gradient(90% 120% at 100% 0%, #16346A 0%, rgba(22,52,106,0) 55%), linear-gradient(180deg, var(--fp-navy) 0%, var(--fp-navy-deep) 100%); }
          .fp-hero-campus { position: absolute; top: 0; right: 0; width: 52%; height: 100%; object-fit: cover; object-position: 60% 30%; opacity: 0.14; filter: grayscale(1);
            -webkit-mask-image: linear-gradient(to left, #000 30%, transparent 100%); mask-image: linear-gradient(to left, #000 30%, transparent 100%); pointer-events: none; }
          .fp-hero-grid { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); align-items: end; gap: clamp(24px, 4vw, 64px); padding-top: clamp(56px, 6vw, 88px); }
          .fp-hero-text { padding-bottom: clamp(72px, 9vw, 140px); }
          .fp-eyebrow { display: flex; align-items: center; gap: 16px; margin: 0 0 22px; font-size: 13px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; color: #FFFFFF; }
          .fp-eyebrow::before { content: ''; width: 44px; height: 3px; border-radius: 2px; background: var(--fp-gold); flex-shrink: 0; }
          .fp-title { margin: 0; font-weight: 700; font-size: clamp(40px, 4.2vw, 72px); line-height: 1.06; letter-spacing: -0.5px; color: #FFFFFF; }
          .fp-title em { font-style: italic; color: var(--fp-gold-2); }
          .fp-title span { white-space: nowrap; }
          .fp-swoosh { display: block; width: min(320px, 70%); height: auto; margin: 22px 0 0 18%; color: var(--fp-gold); }
          .fp-hero-media { position: relative; align-self: end; display: flex; justify-content: center; }
          .fp-hero-media img { display: block; width: 100%; max-width: 680px; height: auto; max-height: 440px; object-fit: contain; object-position: bottom center; }
          .fp-place { position: absolute; right: 0; bottom: clamp(44px, 5vw, 76px); z-index: 3; padding: 10px 22px; border: 1.5px solid var(--fp-gold); border-radius: 999px; background: rgba(7,23,47,0.75);
            font-size: 13px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--fp-gold-2); white-space: nowrap; }
          .fp-curve { position: absolute; left: 0; bottom: -1px; z-index: 2; width: 100%; height: clamp(44px, 6vw, 92px); display: block; }

          /* Body */
          .fp-body { padding-top: clamp(36px, 4vw, 60px); padding-bottom: clamp(40px, 5vw, 72px); color: var(--fp-body); }
          .fp-intro { display: grid; grid-template-columns: minmax(0, 1.05fr) 1px minmax(0, 1fr); gap: clamp(32px, 4.5vw, 72px); }
          .fp-rule { background: linear-gradient(180deg, rgba(217,166,46,0) 0%, var(--fp-gold) 12%, var(--fp-gold) 88%, rgba(217,166,46,0) 100%); }
          .fp-text p { margin: 0 0 1.1em; max-width: 68ch; font-size: clamp(17px, 1.15vw, 19px); line-height: 1.65; color: var(--fp-body); }
          .fp-text p:last-child { margin-bottom: 0; }
          .fp-lead { font-family: 'Playfair Display', Georgia, serif; font-size: 1.12em; font-weight: 700; color: var(--fp-navy); }
          .fp-roles { list-style: none; margin: 0; padding: 0; }
          .fp-roles li { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 22px; padding: 22px 0; border-top: 1px solid var(--fp-line); }
          .fp-roles li:first-child { padding-top: 0; border-top: none; }
          .fp-roles li:last-child { padding-bottom: 0; }
          .fp-role-icon { width: 64px; height: 64px; border-radius: 16px; display: flex; align-items: center; justify-content: center; background: rgba(240,189,72,0.16); color: #A87A12; }
          .fp-roles h3 { margin: 4px 0 6px; font-size: clamp(22px, 1.6vw, 26px); font-weight: 700; line-height: 1.2; color: var(--fp-navy); }
          .fp-roles p { margin: 0; font-size: clamp(15.5px, 1vw, 17px); line-height: 1.6; color: var(--fp-muted); }
          .fp-more { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 0 clamp(32px, 4.5vw, 72px); margin-top: clamp(36px, 4vw, 56px); padding-top: clamp(32px, 3.6vw, 48px); border-top: 1px solid var(--fp-line); }

          /* Partnership banner */
          .fp-banner { position: relative; overflow: hidden; display: grid; grid-template-columns: auto 1px minmax(0, 1fr); align-items: center; gap: clamp(24px, 3vw, 44px);
            margin: clamp(40px, 4.6vw, 64px) 0 0; padding: clamp(28px, 3vw, 40px) clamp(28px, 4vw, 64px); border-radius: 28px; color: var(--fp-gold);
            background: linear-gradient(100deg, var(--fp-navy-deep) 0%, var(--fp-navy) 100%); }
          .fp-banner-campus { position: absolute; top: 0; right: 0; width: 45%; height: 100%; object-fit: cover; opacity: 0.12; filter: grayscale(1);
            -webkit-mask-image: linear-gradient(to left, #000 20%, transparent 100%); mask-image: linear-gradient(to left, #000 20%, transparent 100%); pointer-events: none; }
          .fp-banner > *:not(.fp-banner-campus):not(.fp-banner-curve) { position: relative; z-index: 1; }
          .fp-banner-rule { align-self: stretch; background: var(--fp-gold); opacity: 0.8; }
          .fp-banner blockquote { margin: 0; font-family: 'Playfair Display', Georgia, serif; font-style: italic; font-weight: 600; font-size: clamp(20px, 1.9vw, 30px); line-height: 1.4; color: #FFFFFF; }
          .fp-gold-text { color: var(--fp-gold-2); }
          .fp-banner-curve { position: absolute; right: 0; bottom: 0; width: 38%; height: 46px; pointer-events: none; }

          .fp-ctas { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; margin-top: clamp(32px, 3.6vw, 48px); }
          .fp-btn { display: inline-flex; align-items: center; gap: 10px; padding: 15px 30px; border-radius: 999px; font-size: 15px; font-weight: 700; text-decoration: none; transition: transform 0.2s, box-shadow 0.2s; }
          .fp-btn-primary { background: linear-gradient(135deg, var(--fp-gold-2) 0%, var(--fp-gold) 100%); color: var(--fp-navy-deep); box-shadow: 0 10px 24px rgba(217,166,46,0.28); }
          .fp-btn-secondary { border: 1.5px solid var(--fp-navy); color: var(--fp-navy); }
          .fp-btn:hover { transform: translateY(-2px); }

          @media (max-width: 1023px) {
            .fp-hero-grid { grid-template-columns: 1fr; gap: 0; }
            .fp-hero-text { padding-bottom: 12px; }
            .fp-hero-media img { max-height: 360px; }
            .fp-hero-media { flex-direction: column-reverse; align-items: center; gap: 22px; }
            .fp-place { position: static; }
            .fp-intro { grid-template-columns: 1fr; gap: 36px; }
            .fp-rule { height: 1px; background: linear-gradient(90deg, rgba(217,166,46,0) 0%, var(--fp-gold) 12%, var(--fp-gold) 88%, rgba(217,166,46,0) 100%); }
          }
          @media (max-width: 768px) {
            .fp-sheet { height: 94vh; border-radius: 22px 22px 0 0; }
            .fp-close { top: 12px; right: 12px; }
            .fp-eyebrow { font-size: 11px; letter-spacing: 0.18em; padding-right: 48px; }
            .fp-eyebrow::before { width: 28px; }
            .fp-title { font-size: 38px; }
            .fp-title span { white-space: normal; }
            .fp-swoosh { margin-left: 8%; }
            .fp-place { font-size: 11px; padding: 8px 16px; }
            .fp-more { grid-template-columns: 1fr; }
            .fp-roles li { grid-template-columns: 52px minmax(0, 1fr); gap: 16px; }
            .fp-role-icon { width: 52px; height: 52px; border-radius: 14px; }
            .fp-banner { grid-template-columns: 1fr; text-align: left; gap: 18px; padding: 28px 24px 40px; border-radius: 22px; }
            .fp-banner svg:first-of-type { width: 96px; height: auto; }
            .fp-banner-rule { width: 56px; height: 2px; align-self: start; }
            .fp-banner-curve { width: 60%; }
            .fp-btn { width: 100%; justify-content: center; }
          }
        `}</style>

        <button ref={closeRef} type="button" className="fp-close" onClick={onClose} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
        </button>

        <div className="fp-scroll">
          {/* Hero */}
          <header className="fp-hero">
            <img className="fp-hero-campus" src={campus} alt="" aria-hidden="true" />
            <div className="fp-wrap fp-hero-grid">
              <div className="fp-hero-text">
                <p className="fp-eyebrow">{badge}</p>
                <h2 id="fp-title" className="fp-title" style={serif}>
                  <span>{first}</span>
                  {rest.length ? <><br /><em><span>{rest.join(' ')}</span></em></> : null}
                </h2>
                <svg className="fp-swoosh" viewBox="0 0 320 24" fill="none" aria-hidden="true">
                  <path d="M2 18C70 6 190 2 318 12" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>
              {image ? (
                <div className="fp-hero-media">
                  <img src={image} alt="Students of The Mico University College" />
                  {locationBadge ? <span className="fp-place">{locationBadge}</span> : null}
                </div>
              ) : null}
            </div>
            <svg className="fp-curve" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0,36 C380,10 860,92 1440,46 L1440,100 L0,100 Z" fill="#FAF8F2" />
              <path d="M0,36 C380,10 860,92 1440,46" fill="none" stroke="#D9A62E" strokeWidth="3" vectorEffect="non-scaling-stroke" />
            </svg>
          </header>

          {/* Description and responsibilities */}
          <div className="fp-wrap fp-body">
            <div className="fp-intro">
              <div className="fp-text">
                {intro.map((p, i) => (i === 0 ? <LeadParagraph key={i} text={p} /> : <p key={i}>{p}</p>))}
              </div>
              <span className="fp-rule" aria-hidden="true" />
              <ul className="fp-roles" aria-label="Core responsibilities">
                {RESPONSIBILITIES.map((r) => (
                  <li key={r.title}>
                    <span className="fp-role-icon"><Icon name={r.icon} /></span>
                    <div>
                      <h3 style={serif}>{r.title}</h3>
                      <p>{r.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {more.length ? (
              <div className="fp-more">
                <div className="fp-text">{more.slice(0, half).map((p, i) => <p key={i}>{p}</p>)}</div>
                <div className="fp-text">{more.slice(half).map((p, i) => <p key={i}>{p}</p>)}</div>
              </div>
            ) : null}

            {statement ? (
              <figure className="fp-banner">
                <img className="fp-banner-campus" src={campus} alt="" aria-hidden="true" />
                <ClockTower />
                <span className="fp-banner-rule" aria-hidden="true" />
                <blockquote><Statement text={statement} /></blockquote>
                <svg className="fp-banner-curve" viewBox="0 0 400 46" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0,46 C140,44 300,30 400,0 L400,46 Z" fill="#D9A62E" opacity="0.9" />
                </svg>
              </figure>
            ) : null}

            <div className="fp-ctas">
              <Link href={button1.link} onClick={onClose} className="fp-btn fp-btn-primary">
                {button1.text}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </Link>
              <Link href={button2.link} onClick={onClose} className="fp-btn fp-btn-secondary">{button2.text}</Link>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  )
}
