'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion, animate } from 'framer-motion'
import { client, urlFor, queries, pickProjectImage } from '@/sanity/lib/sanity'

const imgSparkleLarge = '/images/home-static/sparkle-larg.png'
const imgSparkleSmall = '/images/home-static/sparkle-small.png'

const sans = { fontFamily: "'Manrope', sans-serif" }

const BARS     = 40
const AUTOPLAY = 8000                       // ms each project stays up while playing
const EASE     = [0.22, 1, 0.36, 1]
const WIPE     = [0.77, 0, 0.175, 1]

// "$3.5M", "$15M", "$200K" (one decimal at most, trailing .0 dropped)
function formatCurrency(amount) {
  const n = Number(amount) || 0
  const fmt = (v, unit) => `$${(Math.round(v * 10) / 10).toString()}${unit}`
  if (n >= 1000000) return fmt(n / 1000000, 'M')
  if (n >= 1000)    return fmt(n / 1000, 'K')
  return `$${Math.round(n)}`
}

function ArrowIcon({ size = 16 }) {
  return (
    <svg className="pj-arrow" width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12H19M19 12L13 6M19 12L13 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0, marginTop: 3 }}>
      <circle cx="12" cy="12" r="11" fill="rgba(233,173,40,0.16)" />
      <path d="M7 12.5L10.3 15.8L17 9" stroke="#B7800F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="12" cy="9.5" r="2.5" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

// Section heading for the projects slider; sits in its own section above it (see app/page.js)
export function ProjectsIntro() {
  return (
    <section aria-labelledby="pj-heading" style={{ ...sans, textAlign: 'center', padding: '0 24px' }}>
      <p style={{ display: 'inline-flex', alignItems: 'center', gap: 14, margin: '0 0 14px', fontSize: 13, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#040617' }}>
        <span aria-hidden="true" style={{ width: 40, height: 2, borderRadius: 2, background: '#F3AF19' }} />Our Projects
      </p>
      <h2 id="pj-heading" style={{ fontSize: 'clamp(28px, 3vw, 42px)', fontWeight: 700, color: '#040617', letterSpacing: '-0.5px', lineHeight: 1.1, margin: '0 0 10px' }}>
        Creating Lasting <span style={{ color: '#F3AF19' }}>Impact</span>
      </h2>
      <p style={{ fontSize: 'clamp(15px, 1vw, 18px)', color: '#6F7181', margin: '0 auto', maxWidth: 720, lineHeight: 1.6 }}>
        Driven by purpose and inspired by service, The Mico Foundation&rsquo;s projects create opportunities and are a catalyst for lasting impact.
      </p>
    </section>
  )
}

function Background() {
  return (
    <div className="pj-bg" aria-hidden="true">
      <div className="pj-bg-large" style={{ backgroundImage: `url('${imgSparkleLarge}')` }} />
      <div className="pj-bg-small" style={{ backgroundImage: `url('${imgSparkleSmall}')` }} />
    </div>
  )
}

// Counts up from 0 to `value` each time a slide appears
function CountUp({ value, reduce }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (reduce) return
    const controls = animate(0, value, { duration: 1.1, delay: 0.35, ease: EASE, onUpdate: v => setN(Math.round(v)) })
    return () => controls.stop()
  }, [value, reduce])
  return reduce ? value : n
}

function Funding({ p, reduce }) {
  if (!p.hasGoal) return null
  const filled = Math.round((Math.min(p.percent, 100) / 100) * BARS)
  return (
    <div className="pj-fund">
      <div className="pj-fund-top">
        <span className="pj-pct"><CountUp value={p.percent} reduce={reduce} />%<small>funded</small></span>
        <span className="pj-raised">{p.raised} raised of {p.goal}</span>
      </div>
      <div className="pj-bars" role="progressbar" aria-label={`${p.title} funding`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(p.percent, 100)}>
        {Array.from({ length: BARS }).map((_, i) => (
          <span key={i} className={i < filled ? 'pj-bar on pill-on' : 'pj-bar'} style={{ '--i': i }} />
        ))}
      </div>
      <div className="pj-ticks" aria-hidden="true">
        <span>$0</span><span>{p.half}</span><span>{p.goal}</span>
      </div>
    </div>
  )
}

// Photo layer: wipes in over the previous photo, then zooms very slowly while it is showing
function Media({ p, direction, reduce }) {
  const from = direction > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)'
  return (
    <motion.div
      className="pj-photo"
      custom={direction}
      initial={reduce ? { opacity: 0 } : { clipPath: from, zIndex: 2, filter: 'brightness(1)' }}
      animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)', zIndex: 2, filter: 'brightness(1)' }}
      // the outgoing photo stays underneath and dims while the new one wipes across it
      exit={reduce ? { opacity: 0 } : { zIndex: 1, filter: 'brightness(0.55)', transition: { duration: 0.95, ease: WIPE } }}
      transition={{ duration: reduce ? 0.3 : 0.95, ease: WIPE }}
    >
      <motion.img
        src={p.photo}
        alt={p.title}
        initial={{ scale: reduce ? 1 : 1.12 }}
        animate={{ scale: reduce ? 1 : 1.02 }}
        transition={{ duration: reduce ? 0 : 11, ease: 'linear' }}
      />
      {p.location && (
        <motion.span className="pj-loc"
          initial={{ opacity: 0, y: reduce ? 0 : -8 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: reduce ? 0 : 0.6, ease: EASE }}>
          <PinIcon />{p.location}
        </motion.span>
      )}
    </motion.div>
  )
}

// Text layer: label, title, description, funding and buttons rise in one after another
function Info({ p, reduce }) {
  const showChecklist = p.type === 'complete' && p.completedItems.length > 0
  const container = {
    hidden: {},
    show:   { transition: { staggerChildren: reduce ? 0 : 0.07, delayChildren: reduce ? 0 : 0.18 } },
    exit:   { opacity: 0, transition: { duration: 0.2 } },
  }
  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 18 },
    show:   { opacity: 1, y: 0, transition: { duration: reduce ? 0.2 : 0.55, ease: EASE } },
  }
  return (
    <motion.div className="pj-info-inner" variants={container} initial="hidden" animate="show" exit="exit">
      {p.label && <motion.span variants={item} className={p.isComplete ? 'pj-status done' : 'pj-status'}>{p.label}</motion.span>}
      <motion.h3 variants={item} className="pj-name">{p.title}</motion.h3>
      {showChecklist ? (
        <motion.ul variants={item} className="pj-list">
          {p.completedItems.map((it, i) => <li key={i}><CheckIcon />{it}</li>)}
        </motion.ul>
      ) : (
        p.desc && <motion.p variants={item} className="pj-desc">{p.desc}</motion.p>
      )}
      <motion.div variants={item} style={{ width: '100%' }}><Funding p={p} reduce={reduce} /></motion.div>
      <motion.div variants={item} className="pj-actions">
        <a className="pj-btn" href={p.type === 'active' ? `/projectdetail/${p.slug}` : '/projects'}>
          {p.btnText}<ArrowIcon />
        </a>
        <a className="pj-more" href={`/projects?project=${p.slug}`}>Learn More</a>
      </motion.div>
    </motion.div>
  )
}

function PlayPauseIcon({ playing }) {
  return playing ? (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" /></svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" /></svg>
  )
}

export default function Projects() {
  const [projectsData, setProjectsData] = useState(null)
  const [loading,      setLoading]      = useState(true)
  const [current,      setCurrent]      = useState(0)
  const [direction,    setDirection]    = useState(1)
  const [userPlay,     setUserPlay]     = useState(null)   // the play / pause button; null until pressed
  const [hovered,      setHovered]      = useState(false)  // pointer or keyboard focus inside the slider
  const [inView,       setInView]       = useState(false)
  const reduce    = useReducedMotion()
  const touchRef  = useRef(null)
  const regionRef = useRef(null)
  const railRef   = useRef(null)

  useEffect(() => {
    async function fetchProjects() {
      try {
        const data = await client.fetch(queries.projects)
        setProjectsData(data)
      } catch (error) {
        console.error('Error fetching projects:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchProjects()
  }, [])

  // Plays by default; with reduced motion nothing moves on its own unless the visitor presses play
  const autoplay = userPlay ?? !reduce

  const projects = projectsData?.map(project => {
    const target  = Number(project.targetAmount) || 0
    const donated = Number(project.amountDonated) || 0
    const label   = (project.label || '').replace(/\s+/g, ' ').trim()
    const image   = pickProjectImage(project, 'homeSlider')
    return {
      id:             project._id,
      slug:           project.slug,
      type:           project.status,
      label,
      isComplete:     project.status === 'complete' || /complete/i.test(label),
      title:          (project.title || '').replace(/\s+/g, ' ').trim(),
      location:       project.location,
      desc:           project.description,
      completedItems: project.completedItems || [],
      photo:          urlFor(image).width(1200).url(),
      thumb:          urlFor(image).width(360).url(),
      hasGoal:        target > 0,
      percent:        target > 0 ? Math.round((donated / target) * 100) : 0,
      goal:           formatCurrency(target),
      half:           formatCurrency(target / 2),
      raised:         formatCurrency(donated),
      btnText:        project.buttonText || 'View Project',
    }
  }) || []

  const count = projects.length
  const goTo = useCallback((idx, dir) => {
    if (idx === current) return
    setDirection(dir ?? (idx > current ? 1 : -1))
    setCurrent(idx)
  }, [current])
  const prev = useCallback(() => goTo((current - 1 + count) % count, -1), [current, count, goTo])
  const next = useCallback(() => goTo((current + 1) % count, 1), [current, count, goTo])

  // Only run the timer while the slider is on screen
  useEffect(() => {
    const el = regionRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [count])

  // Keep the active project name in view when the timeline scrolls sideways (phones)
  useEffect(() => {
    const rail = railRef.current
    const tab = rail?.children[current]
    if (!rail || !tab || rail.scrollWidth <= rail.clientWidth) return
    rail.scrollTo({ left: tab.offsetLeft - (rail.clientWidth - tab.clientWidth) / 2, behavior: reduce ? 'auto' : 'smooth' })
  }, [current, reduce])

  const running = autoplay && !hovered && inView && count > 1
  // The gold line under the active name is the timer; it freezes when paused and only shows full when nothing is timed
  const timed = !reduce || userPlay !== null

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); prev() }
    if (e.key === 'ArrowRight') { e.preventDefault(); next() }
  }
  const onTouchStart = (e) => { const t = e.touches[0]; touchRef.current = { x: t.clientX, y: t.clientY } }
  const onTouchEnd = (e) => {
    const start = touchRef.current; touchRef.current = null
    if (!start) return
    const t = e.changedTouches[0]
    const dx = t.clientX - start.x, dy = t.clientY - start.y
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) (dx < 0 ? next : prev)()
  }

  const p = projects[current]

  return (
    <section className="pj-section" aria-label="Foundation projects">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');
        .pj-section { --pj-navy:#0B1D3A; --pj-ivory:#FAF8F3; --pj-gold:#E9AD28; --pj-gold-ink:#9A6A06; --pj-text:#101828; --pj-muted:#667085; --pj-line:#EAE6DD;
          position: relative; overflow: hidden; background: var(--pj-ivory); padding: clamp(40px, 4vw, 64px) 0 clamp(32px, 3vw, 48px); font-family: 'Manrope', sans-serif; }

        .pj-bg { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
        .pj-bg-large, .pj-bg-small { position: absolute; inset: 0; background-repeat: repeat;
          -webkit-mask-image: radial-gradient(ellipse 75% 70% at 50% 50%, transparent 35%, #000 100%); mask-image: radial-gradient(ellipse 75% 70% at 50% 50%, transparent 35%, #000 100%); }
        .pj-bg-large { background-size: 1200px auto; opacity: 0.55; }
        .pj-bg-small { background-size: 600px auto; background-position: 300px 100px; opacity: 0.35; }

        .pj-stage { position: relative; z-index: 1; max-width: 1680px; margin: 0 auto; padding: 0 clamp(20px, 3.5vw, 56px); }
        .pj-card { display: grid; grid-template-columns: minmax(0, 46fr) minmax(0, 54fr); min-height: clamp(520px, 42vw, 700px); background: #FFFDF9; border: 1px solid var(--pj-line); border-radius: 24px; overflow: hidden;
          box-shadow: 0 30px 70px -36px rgba(11,29,58,0.35), 0 2px 6px rgba(11,29,58,0.04); }

        .pj-media { position: relative; min-height: 100%; overflow: hidden; background: #E9E4D8; }
        .pj-photo { position: absolute; inset: 0; overflow: hidden; will-change: clip-path; }
        .pj-photo img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; transform-origin: 50% 55%; }
        .pj-loc { position: absolute; top: 20px; left: 20px; z-index: 1; display: inline-flex; align-items: center; gap: 8px; max-width: calc(100% - 40px); padding: 8px 14px; border-radius: 999px;
          background: rgba(11,29,58,0.62); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); color: #FFFFFF; font-size: 14px; font-weight: 600; line-height: 1.3; }

        .pj-info { display: grid; align-items: center; padding: clamp(28px, 4vw, 72px) clamp(24px, 4.4vw, 84px); }
        .pj-info > * { grid-area: 1 / 1; }
        .pj-info-inner { display: flex; flex-direction: column; align-items: flex-start; }
        .pj-status { display: inline-block; padding: 7px 14px; border-radius: 999px; background: rgba(233,173,40,0.14); color: var(--pj-gold-ink); font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; }
        .pj-status.done { background: var(--pj-navy); color: #F4C55A; }
        .pj-name { margin: 16px 0 0; font-size: clamp(26px, 2.3vw, 38px); font-weight: 800; line-height: 1.15; letter-spacing: -0.6px; color: var(--pj-navy); }
        .pj-desc { margin: 16px 0 0; max-width: 680px; font-size: clamp(15.5px, 1.1vw, 18px); line-height: 1.7; color: var(--pj-text); }
        .pj-list { list-style: none; margin: 18px 0 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
        .pj-list li { display: flex; gap: 10px; font-size: 16px; line-height: 1.55; color: var(--pj-text); }

        .pj-fund { width: 100%; max-width: 680px; margin-top: clamp(22px, 2.4vw, 36px); }
        .pj-fund-top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; }
        .pj-pct { font-size: 24px; font-weight: 800; color: var(--pj-navy); letter-spacing: -0.3px; font-variant-numeric: tabular-nums; }
        .pj-pct small { margin-left: 8px; font-size: 13px; font-weight: 600; color: var(--pj-muted); letter-spacing: 0.02em; }
        .pj-raised { font-size: 14px; font-weight: 600; color: var(--pj-muted); }
        .pj-bars { display: flex; gap: 3px; height: 20px; }
        .pj-bar { flex: 1; border-radius: 20px; background: var(--pj-line); transform-origin: bottom; animation: pjBarIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards; animation-delay: calc(var(--i) * 12ms + 320ms); }
        .pj-bar.on { background: var(--pj-gold); }
        @keyframes pjBarIn { from { transform: scaleY(0.25); opacity: 0; } }
        .pj-ticks { display: flex; justify-content: space-between; margin-top: 8px; font-size: 14px; font-weight: 500; color: var(--pj-muted); }

        .pj-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 14px 28px; margin-top: clamp(24px, 2.6vw, 34px); }
        .pj-btn { display: inline-flex; align-items: center; gap: 10px; padding: 15px 26px; border-radius: 14px; background: var(--pj-gold); color: var(--pj-navy); font-size: 16px; font-weight: 700; text-decoration: none;
          box-shadow: 0 10px 22px -12px rgba(233,173,40,0.9); transition: background-color 0.2s, transform 0.2s, box-shadow 0.2s; }
        .pj-btn:hover { background: #F2BC3F; transform: translateY(-1px); box-shadow: 0 14px 26px -12px rgba(233,173,40,0.95); }
        .pj-btn .pj-arrow { transition: transform 0.2s; }
        .pj-btn:hover .pj-arrow { transform: translateX(3px); }
        .pj-more { font-size: 16px; font-weight: 600; color: var(--pj-navy); text-decoration: underline; text-underline-offset: 6px; text-decoration-thickness: 1.5px; transition: color 0.2s; }
        .pj-more:hover { color: var(--pj-gold-ink); }

        /* Timeline: project names double as navigation and as the timer */
        .pj-timeline { position: relative; z-index: 1; max-width: 1680px; margin: clamp(22px, 2.4vw, 34px) auto 0; padding: 0 clamp(20px, 3.5vw, 56px); display: flex; align-items: flex-start; gap: clamp(14px, 1.6vw, 24px); }
        .pj-play { flex: 0 0 auto; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; margin-top: 2px; border-radius: 50%; border: 1px solid var(--pj-line); background: #FFFFFF; color: var(--pj-navy); cursor: pointer;
          box-shadow: 0 8px 18px -10px rgba(11,29,58,0.35); transition: background-color 0.2s, color 0.2s; }
        .pj-play:hover { background: var(--pj-navy); color: #FFFFFF; }
        .pj-rail { position: relative; flex: 1; min-width: 0; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: clamp(10px, 1.2vw, 20px); list-style: none; margin: 0; padding: 0; }
        .pj-rail > li { position: relative; min-width: 0; }
        .pj-tab { position: relative; display: block; width: 100%; padding: 14px 0 6px; border: 0; background: none; text-align: left; cursor: pointer; font-family: inherit; color: var(--pj-muted); }
        .pj-track { position: absolute; top: 0; left: 0; right: 0; height: 3px; border-radius: 3px; background: var(--pj-line); overflow: hidden; }
        .pj-fill { position: absolute; inset: 0; border-radius: 3px; background: var(--pj-gold); transform-origin: left center; transform: scaleX(0); }
        .pj-fill.static { transform: scaleX(1); }
        .pj-fill.timed { animation: pjFill linear forwards; }
        @keyframes pjFill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .pj-num { display: block; font-size: 12px; font-weight: 700; letter-spacing: 0.12em; color: #A9A396; transition: color 0.3s; font-variant-numeric: tabular-nums; }
        .pj-tab-title { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-top: 4px; font-size: 14.5px; font-weight: 600; line-height: 1.35; transition: color 0.3s; }
        .pj-tab:hover .pj-tab-title { color: var(--pj-navy); }
        .pj-tab[aria-current="true"] .pj-track { background: rgba(233,173,40,0.3); }
        .pj-tab[aria-current="true"] .pj-num { color: var(--pj-gold-ink); }
        .pj-tab[aria-current="true"] .pj-tab-title { color: var(--pj-navy); font-weight: 700; }
        .pj-tab:focus-visible, .pj-play:focus-visible, .pj-btn:focus-visible, .pj-more:focus-visible { outline: 3px solid var(--pj-gold); outline-offset: 3px; border-radius: 8px; }
        .pj-play:focus-visible { border-radius: 50%; }

        /* Hover preview of a project's photo above its name (desktop pointers only) */
        .pj-peek { position: absolute; left: 50%; bottom: calc(100% + 12px); width: 184px; aspect-ratio: 16 / 10; border-radius: 12px; overflow: hidden; pointer-events: none; opacity: 0;
          transform: translate(-50%, 8px) scale(0.96); transition: opacity 0.25s, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1); box-shadow: 0 18px 36px -16px rgba(11,29,58,0.45); border: 3px solid #FFFFFF; background: #E9E4D8; z-index: 3; }
        .pj-peek img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .pj-rail > li:first-child .pj-peek { left: 0; transform: translate(0, 8px) scale(0.96); }
        .pj-rail > li:last-child .pj-peek { left: auto; right: 0; transform: translate(0, 8px) scale(0.96); }
        @media (hover: hover) and (min-width: 861px) {
          .pj-tab:not([aria-current="true"]):hover .pj-peek { opacity: 1; transform: translate(-50%, 0) scale(1); }
          .pj-rail > li:first-child .pj-tab:not([aria-current="true"]):hover .pj-peek,
          .pj-rail > li:last-child .pj-tab:not([aria-current="true"]):hover .pj-peek { transform: translate(0, 0) scale(1); }
        }

        .pj-empty { position: relative; z-index: 1; text-align: center; color: var(--pj-muted); font-size: 18px; padding: 40px 24px; }
        .pj-skeleton { min-height: clamp(520px, 42vw, 700px); border-radius: 24px; border: 1px solid var(--pj-line); background: linear-gradient(90deg, #F3EFE6 0%, #FBF9F4 50%, #F3EFE6 100%); }

        @media (max-width: 1100px) {
          .pj-card { grid-template-columns: minmax(0, 44fr) minmax(0, 56fr); min-height: 460px; }
          .pj-info { padding: 30px 32px; }
          .pj-name { font-size: 26px; }
          .pj-desc { font-size: 15.5px; line-height: 1.65; }
          .pj-tab-title { font-size: 13.5px; }
        }
        @media (max-width: 860px) {
          .pj-card { grid-template-columns: 1fr; min-height: 0; border-radius: 20px; }
          .pj-media { min-height: 0; height: clamp(220px, 56vw, 380px); }
          .pj-info { padding: 24px 22px 28px; }
          .pj-name { margin-top: 14px; font-size: 26px; }
          .pj-desc { font-size: 16px; }
          .pj-actions { width: 100%; }
          .pj-btn { flex: 1 1 100%; justify-content: center; padding: 16px 20px; text-align: center; line-height: 1.3; }
          .pj-more { margin: 0 auto; }
          .pj-bars { height: 16px; gap: 2px; }
          .pj-skeleton { min-height: 640px; }
          .pj-rail { display: flex; overflow-x: auto; scroll-snap-type: x proximity; scrollbar-width: none; -ms-overflow-style: none; padding-bottom: 2px; }
          .pj-rail::-webkit-scrollbar { display: none; }
          .pj-rail > li { flex: 0 0 168px; scroll-snap-align: center; }
          .pj-peek { display: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .pj-btn, .pj-btn .pj-arrow, .pj-play, .pj-num, .pj-tab-title, .pj-peek { transition: none; }
          .pj-btn:hover { transform: none; }
          .pj-bar { animation: none; }
        }
      `}</style>

      <Background />

      {loading ? (
        <div className="pj-stage"><div className="pj-skeleton" aria-label="Loading projects" /></div>
      ) : count === 0 ? (
        <p className="pj-empty">No projects available</p>
      ) : (
        <div
          ref={regionRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="Foundation projects"
          onKeyDown={onKeyDown}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false) }}
        >
          <div className="pj-stage">
            <article className="pj-card" aria-roledescription="slide" aria-label={`${current + 1} of ${count}: ${p.title}`}
              onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <div className="pj-media">
                <AnimatePresence initial={false} custom={direction}>
                  <Media key={p.id || current} p={p} direction={direction} reduce={reduce} />
                </AnimatePresence>
              </div>
              <div className="pj-info" aria-live={running ? 'off' : 'polite'}>
                <AnimatePresence initial={false}>
                  <Info key={p.id || current} p={p} reduce={reduce} />
                </AnimatePresence>
              </div>
            </article>
          </div>

          {count > 1 && (
            <div className="pj-timeline">
              <button type="button" className="pj-play" onClick={() => setUserPlay(!autoplay)}
                aria-label={autoplay ? 'Pause automatic project changes' : 'Play automatic project changes'}>
                <PlayPauseIcon playing={autoplay} />
              </button>
              <ol className="pj-rail" ref={railRef}>
                {projects.map((proj, i) => {
                  const active = i === current
                  return (
                    <li key={proj.id || i}>
                      <button type="button" className="pj-tab" onClick={() => goTo(i)}
                        aria-label={`Show project ${i + 1} of ${count}: ${proj.title}`} aria-current={active ? 'true' : undefined}>
                        <span className="pj-track" aria-hidden="true">
                          {active && (timed ? (
                            <span key={`fill-${current}`} className="pj-fill timed"
                              style={{ animationDuration: `${AUTOPLAY}ms`, animationPlayState: running ? 'running' : 'paused' }}
                              onAnimationEnd={next} />
                          ) : (
                            <span className="pj-fill static" />
                          ))}
                        </span>
                        <span className="pj-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                        <span className="pj-tab-title" aria-hidden="true">{proj.title}</span>
                        <span className="pj-peek" aria-hidden="true"><img src={proj.thumb} alt="" loading="lazy" /></span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
