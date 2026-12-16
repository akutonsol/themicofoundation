'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { client, urlFor, queries, pickProjectImage } from '@/sanity/lib/sanity'

const imgSparkleLarge = '/images/home-static/sparkle-larg.png'
const imgSparkleSmall = '/images/home-static/sparkle-small.png'

const sans  = { fontFamily: "'Manrope', sans-serif" }
const serif = { fontFamily: "'Playfair Display', Georgia, serif" }

const BARS     = 40
const AUTOPLAY = 8000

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

function Chevron({ dir }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={dir === 'prev' ? 'M15 18L9 12L15 6' : 'M9 18L15 12L9 6'} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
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

function Header() {
  return (
    <div className="pj-head">
      <p className="pj-eyebrow"><span aria-hidden="true" />Our Projects</p>
      <h2 id="pj-heading" className="pj-title" style={serif}>Creating Lasting <em>Impact</em></h2>
      <p className="pj-sub">
        Driven by purpose and inspired by service, The Mico Foundation&rsquo;s projects create opportunities and are a catalyst for lasting impact.
      </p>
    </div>
  )
}

function Background() {
  return (
    <div className="pj-bg" aria-hidden="true">
      <div className="pj-bg-large" style={{ backgroundImage: `url('${imgSparkleLarge}')` }} />
      <div className="pj-bg-small" style={{ backgroundImage: `url('${imgSparkleSmall}')` }} />
      <svg className="pj-swoosh pj-swoosh-r" viewBox="0 0 200 400" preserveAspectRatio="none">
        <path d="M200 0 C 150 120, 90 170, 0 260 L 0 300 C 100 210, 165 150, 200 60 Z" fill="#E9AD28" opacity="0.85" />
      </svg>
      <svg className="pj-swoosh pj-swoosh-l" viewBox="0 0 200 400" preserveAspectRatio="none">
        <path d="M0 400 C 50 280, 110 230, 200 140 L 200 100 C 100 190, 35 250, 0 340 Z" fill="#E9AD28" opacity="0.85" />
      </svg>
    </div>
  )
}

function Funding({ p }) {
  if (!p.hasGoal) return null
  const filled = Math.round((Math.min(p.percent, 100) / 100) * BARS)
  return (
    <div className="pj-fund">
      <div className="pj-fund-top">
        <span className="pj-pct">{p.percent}%<small>funded</small></span>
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

function Slide({ p }) {
  const showChecklist = p.type === 'complete' && p.completedItems.length > 0
  return (
    <article className="pj-card" aria-roledescription="slide" aria-label={p.title}>
      <div className="pj-media">
        <img src={p.photo} alt={p.title} />
        {p.location && (
          <span className="pj-loc">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
              <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="12" cy="9.5" r="2.5" stroke="currentColor" strokeWidth="2" />
            </svg>
            {p.location}
          </span>
        )}
      </div>
      <div className="pj-info">
        {p.label && <span className={p.isComplete ? 'pj-status done' : 'pj-status'}>{p.label}</span>}
        <h3 className="pj-name" style={serif}>{p.title}</h3>
        {showChecklist ? (
          <ul className="pj-list">
            {p.completedItems.map((item, i) => <li key={i}><CheckIcon />{item}</li>)}
          </ul>
        ) : (
          p.desc && <p className="pj-desc">{p.desc}</p>
        )}
        <Funding p={p} />
        <div className="pj-actions">
          <a className="pj-btn" href={p.type === 'active' ? `/projectdetail/${p.slug}` : '/projects'}>
            {p.btnText}<ArrowIcon />
          </a>
          <a className="pj-more" href={`/projects?project=${p.slug}`}>Learn More</a>
        </div>
      </div>
    </article>
  )
}

export default function Projects() {
  const [projectsData, setProjectsData] = useState(null)
  const [loading,      setLoading]      = useState(true)
  const [current,      setCurrent]      = useState(0)
  const [direction,    setDirection]    = useState(1)
  const [paused,       setPaused]       = useState(false)
  const reduce  = useReducedMotion()
  const touchRef = useRef(null)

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

  const projects = projectsData?.map(project => {
    const target  = Number(project.targetAmount) || 0
    const donated = Number(project.amountDonated) || 0
    const label   = (project.label || '').replace(/\s+/g, ' ').trim()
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
      photo:          urlFor(pickProjectImage(project, 'homeSlider')).width(1200).url(),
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
    setDirection(dir ?? (idx > current ? 1 : -1))
    setCurrent(idx)
  }, [current])
  const prev = useCallback(() => goTo((current - 1 + count) % count, -1), [current, count, goTo])
  const next = useCallback(() => goTo((current + 1) % count, 1), [current, count, goTo])

  // Autoplay: pauses while the pointer or keyboard focus is in the slider, and is off for reduced motion
  useEffect(() => {
    if (count < 2 || paused || reduce) return
    const timer = setInterval(next, AUTOPLAY)
    return () => clearInterval(timer)
  }, [count, paused, reduce, next])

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

  const shift = reduce ? 0 : 48
  const variants = {
    enter:  d => ({ opacity: 0, x: d * shift }),
    center: { opacity: 1, x: 0 },
    exit:   d => ({ opacity: 0, x: -d * shift }),
  }

  const p = projects[current]

  return (
    <section className="pj-section" aria-labelledby="pj-heading">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600;1,700&family=Manrope:wght@400;500;600;700;800&display=swap');
        .pj-section { --pj-navy:#0B1D3A; --pj-ivory:#FAF8F3; --pj-gold:#E9AD28; --pj-gold-ink:#9A6A06; --pj-text:#101828; --pj-muted:#667085; --pj-line:#EAE6DD;
          position: relative; overflow: hidden; background: var(--pj-ivory); padding: clamp(56px, 6.5vw, 104px) 0 clamp(56px, 6vw, 96px); font-family: 'Manrope', sans-serif; }

        .pj-bg { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
        .pj-bg-large, .pj-bg-small { position: absolute; inset: 0; background-repeat: repeat;
          -webkit-mask-image: radial-gradient(ellipse 75% 70% at 50% 50%, transparent 35%, #000 100%); mask-image: radial-gradient(ellipse 75% 70% at 50% 50%, transparent 35%, #000 100%); }
        .pj-bg-large { background-size: 1200px auto; opacity: 0.55; }
        .pj-bg-small { background-size: 600px auto; background-position: 300px 100px; opacity: 0.35; }
        .pj-swoosh { position: absolute; width: clamp(90px, 11vw, 190px); height: clamp(240px, 26vw, 420px); }
        .pj-swoosh-r { right: 0; top: 34%; }
        .pj-swoosh-l { left: 0; top: 52%; }

        .pj-head { position: relative; z-index: 1; max-width: 860px; margin: 0 auto; padding: 0 24px clamp(36px, 4vw, 56px); text-align: center; }
        .pj-eyebrow { display: inline-flex; align-items: center; gap: 14px; margin: 0 0 14px; font-size: 13px; font-weight: 700; letter-spacing: 0.28em; text-transform: uppercase; color: var(--pj-navy); }
        .pj-eyebrow span { width: 40px; height: 2px; background: var(--pj-gold); border-radius: 2px; }
        .pj-title { margin: 0; font-size: clamp(30px, 3vw, 44px); font-weight: 700; line-height: 1.1; letter-spacing: -0.3px; color: var(--pj-navy); }
        .pj-title em { font-style: italic; color: var(--pj-gold); }
        .pj-sub { margin: 16px auto 0; max-width: 720px; font-size: clamp(16px, 1.25vw, 18px); line-height: 1.65; color: var(--pj-muted); }

        .pj-stage { position: relative; z-index: 1; max-width: 1400px; margin: 0 auto; padding: 0 clamp(20px, 4.5vw, 72px); }
        .pj-track { position: relative; display: grid; }
        .pj-track > * { grid-area: 1 / 1; }
        .pj-card { display: grid; grid-template-columns: minmax(0, 46fr) minmax(0, 54fr); min-height: clamp(480px, 38vw, 560px); background: #FFFDF9; border: 1px solid var(--pj-line); border-radius: 24px; overflow: hidden;
          box-shadow: 0 30px 70px -36px rgba(11,29,58,0.35), 0 2px 6px rgba(11,29,58,0.04); }
        .pj-media { position: relative; min-height: 100%; background: #E9E4D8; }
        .pj-media img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
        .pj-loc { position: absolute; top: 20px; left: 20px; display: inline-flex; align-items: center; gap: 8px; max-width: calc(100% - 40px); padding: 8px 14px; border-radius: 999px;
          background: rgba(11,29,58,0.62); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); color: #FFFFFF; font-size: 14px; font-weight: 600; line-height: 1.3; }
        .pj-info { display: flex; flex-direction: column; align-items: flex-start; padding: clamp(28px, 3.6vw, 56px) clamp(24px, 3.8vw, 60px); }
        .pj-status { display: inline-block; padding: 7px 14px; border-radius: 999px; background: rgba(233,173,40,0.14); color: var(--pj-gold-ink); font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; }
        .pj-status.done { background: var(--pj-navy); color: #F4C55A; }
        .pj-name { margin: 16px 0 0; font-size: clamp(26px, 2.3vw, 36px); font-weight: 700; line-height: 1.15; letter-spacing: -0.2px; color: var(--pj-navy); }
        .pj-desc { margin: 16px 0 0; font-size: clamp(15.5px, 1.1vw, 17px); line-height: 1.7; color: var(--pj-text); }
        .pj-list { list-style: none; margin: 18px 0 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
        .pj-list li { display: flex; gap: 10px; font-size: 16px; line-height: 1.55; color: var(--pj-text); }

        .pj-fund { width: 100%; margin-top: clamp(22px, 2.4vw, 32px); }
        .pj-fund-top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 10px; }
        .pj-pct { font-size: 24px; font-weight: 800; color: var(--pj-navy); letter-spacing: -0.3px; }
        .pj-pct small { margin-left: 8px; font-size: 13px; font-weight: 600; color: var(--pj-muted); letter-spacing: 0.02em; }
        .pj-raised { font-size: 14px; font-weight: 600; color: var(--pj-muted); }
        .pj-bars { display: flex; gap: 3px; height: 20px; }
        .pj-bar { flex: 1; border-radius: 20px; background: var(--pj-line); transform-origin: bottom; }
        .pj-bar.on { background: var(--pj-gold); }
        .pj-ticks { display: flex; justify-content: space-between; margin-top: 8px; font-size: 14px; font-weight: 500; color: var(--pj-muted); }

        .pj-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 14px 28px; margin-top: clamp(24px, 2.6vw, 34px); }
        .pj-btn { display: inline-flex; align-items: center; gap: 10px; padding: 15px 26px; border-radius: 14px; background: var(--pj-gold); color: var(--pj-navy); font-size: 16px; font-weight: 700; text-decoration: none;
          box-shadow: 0 10px 22px -12px rgba(233,173,40,0.9); transition: background-color 0.2s, transform 0.2s, box-shadow 0.2s; }
        .pj-btn:hover { background: #F2BC3F; transform: translateY(-1px); box-shadow: 0 14px 26px -12px rgba(233,173,40,0.95); }
        .pj-btn .pj-arrow { transition: transform 0.2s; }
        .pj-btn:hover .pj-arrow { transform: translateX(3px); }
        .pj-more { font-size: 16px; font-weight: 600; color: var(--pj-navy); text-decoration: underline; text-underline-offset: 6px; text-decoration-thickness: 1.5px; transition: color 0.2s; }
        .pj-more:hover { color: var(--pj-gold-ink); }
        .pj-btn:focus-visible, .pj-more:focus-visible, .pj-nav:focus-visible, .pj-dot:focus-visible { outline: 3px solid var(--pj-gold); outline-offset: 3px; }

        .pj-nav { display: flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 50%; border: 1px solid var(--pj-line); background: #FFFFFF; color: var(--pj-navy); cursor: pointer;
          box-shadow: 0 10px 24px -10px rgba(11,29,58,0.3); transition: transform 0.2s, background-color 0.2s, color 0.2s; }
        .pj-nav:hover { background: var(--pj-navy); color: #FFFFFF; }
        .pj-stage > .pj-nav { position: absolute; top: 50%; z-index: 2; transform: translate(-50%, -50%); }
        .pj-stage > .pj-nav.prev { left: clamp(20px, 4.5vw, 72px); }
        .pj-stage > .pj-nav.next { right: clamp(20px, 4.5vw, 72px); transform: translate(50%, -50%); }

        .pj-pager { position: relative; z-index: 1; display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: clamp(24px, 2.6vw, 36px); }
        .pj-pager .pj-nav { display: none; width: 48px; height: 48px; }
        .pj-dots { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; justify-content: center; }
        .pj-dot { display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border: 0; background: none; cursor: pointer; }
        .pj-dot span { display: block; width: 10px; height: 10px; border-radius: 999px; background: #D5D0C4; transition: width 0.3s, background-color 0.3s; }
        .pj-dot[aria-current="true"] { width: 36px; }
        .pj-dot[aria-current="true"] span { width: 28px; background: var(--pj-gold); }

        .pj-empty { position: relative; z-index: 1; text-align: center; color: var(--pj-muted); font-size: 18px; padding: 40px 24px; }
        .pj-skeleton { min-height: clamp(480px, 38vw, 560px); border-radius: 24px; border: 1px solid var(--pj-line); background: linear-gradient(90deg, #F3EFE6 0%, #FBF9F4 50%, #F3EFE6 100%); }

        @media (max-width: 1100px) {
          .pj-card { grid-template-columns: minmax(0, 44fr) minmax(0, 56fr); min-height: 460px; }
          .pj-info { padding: 30px 32px; }
          .pj-name { font-size: 26px; }
          .pj-desc { font-size: 15.5px; line-height: 1.65; }
        }
        @media (max-width: 860px) {
          .pj-swoosh { display: none; }
          .pj-card { grid-template-columns: 1fr; min-height: 0; border-radius: 20px; }
          .pj-media { min-height: 0; height: clamp(220px, 56vw, 380px); }
          .pj-info { padding: 24px 22px 28px; }
          .pj-name { margin-top: 14px; font-size: 26px; }
          .pj-desc { font-size: 16px; }
          .pj-actions { width: 100%; }
          .pj-btn { flex: 1 1 100%; justify-content: center; padding: 16px 20px; text-align: center; line-height: 1.3; }
          .pj-more { margin: 0 auto; }
          .pj-stage > .pj-nav { display: none; }
          .pj-pager .pj-nav { display: flex; }
          .pj-bars { height: 16px; gap: 2px; }
          .pj-skeleton { min-height: 640px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .pj-btn, .pj-btn .pj-arrow, .pj-nav, .pj-dot span { transition: none; }
          .pj-btn:hover { transform: none; }
        }
      `}</style>

      <Background />
      <Header />

      {loading ? (
        <div className="pj-stage"><div className="pj-skeleton" aria-label="Loading projects" /></div>
      ) : count === 0 ? (
        <p className="pj-empty">No projects available</p>
      ) : (
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Foundation projects"
          onKeyDown={onKeyDown}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false) }}
        >
          <div className="pj-stage">
            {count > 1 && (
              <button type="button" className="pj-nav prev" onClick={prev} aria-label="Previous project"><Chevron dir="prev" /></button>
            )}
            <div className="pj-track" aria-live={paused || reduce ? 'polite' : 'off'} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <AnimatePresence initial={false} custom={direction}>
                <motion.div
                  key={p.id || current}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: reduce ? 0.2 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Slide p={p} />
                </motion.div>
              </AnimatePresence>
            </div>
            {count > 1 && (
              <button type="button" className="pj-nav next" onClick={next} aria-label="Next project"><Chevron dir="next" /></button>
            )}
          </div>

          {count > 1 && (
            <div className="pj-pager">
              <button type="button" className="pj-nav" onClick={prev} aria-label="Previous project"><Chevron dir="prev" /></button>
              <div className="pj-dots">
                {projects.map((proj, i) => (
                  <button key={proj.id || i} type="button" className="pj-dot" onClick={() => goTo(i)}
                    aria-label={`Show project ${i + 1} of ${count}: ${proj.title}`} aria-current={i === current ? 'true' : undefined}>
                    <span />
                  </button>
                ))}
              </div>
              <button type="button" className="pj-nav" onClick={next} aria-label="Next project"><Chevron dir="next" /></button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
