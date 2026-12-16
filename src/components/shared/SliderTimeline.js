'use client'
import { useState, useEffect, useRef } from 'react'

/*
  Shared navigation for the home page sliders (Projects, People Behind the Impact).
  A row of item names replaces arrows and dots: the gold line above the active name
  is the timer, a pause / play button stops it, and clicking a name jumps to it.

  useSliderTimer() holds the play state; <SliderTimeline> draws the row.
*/

// Play state shared by a slider and its timeline.
// Plays by default; with reduced motion nothing moves on its own unless the visitor presses play.
// The timer also waits while the pointer or keyboard focus is in the slider, and while it is off screen.
export function useSliderTimer({ count, reduce }) {
  const [userPlay, setUserPlay] = useState(null)   // null until the button is pressed
  const [hovered,  setHovered]  = useState(false)
  const [inView,   setInView]   = useState(false)
  const [region,   setRegion]   = useState(null)   // the slider element, via a callback ref

  useEffect(() => {
    if (!region) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(region)
    return () => io.disconnect()
  }, [region])

  const autoplay = userPlay ?? !reduce
  return {
    attach: setRegion,                            // pass as ref= on the slider element
    autoplay,
    running: autoplay && !hovered && inView && count > 1,
    timed: !reduce || userPlay !== null,          // otherwise the active line just shows full
    togglePlay: () => setUserPlay(!autoplay),
    regionHandlers: {
      onMouseEnter: () => setHovered(true),
      onMouseLeave: () => setHovered(false),
      onFocus: () => setHovered(true),
      onBlur: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false) },
    },
  }
}

// Swipe left / right on touch screens
export function useSwipe(onPrev, onNext) {
  const start = useRef(null)
  return {
    onTouchStart: (e) => { const t = e.touches[0]; start.current = { x: t.clientX, y: t.clientY } },
    onTouchEnd: (e) => {
      const s = start.current; start.current = null
      if (!s) return
      const t = e.changedTouches[0]
      const dx = t.clientX - s.x, dy = t.clientY - s.y
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) (dx < 0 ? onNext : onPrev)()
    },
  }
}

function PlayPauseIcon({ playing }) {
  return playing ? (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" /></svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" fill="currentColor" /></svg>
  )
}

/*
  items:    [{ key, title, subtitle?, thumb?, duration? }]  (duration in ms, defaults to `duration`)
  noun:     what one item is called in labels ("project", "quote")
  timer:    the object returned by useSliderTimer()
*/
export default function SliderTimeline({ items, current, onSelect, onNext, timer, reduce, duration = 8000, noun = 'item', className = '' }) {
  const railRef = useRef(null)
  const count = items.length

  // Keep the active name in view when the row scrolls sideways (phones)
  useEffect(() => {
    const rail = railRef.current
    const tab = rail?.children[current]
    if (!rail || !tab || rail.scrollWidth <= rail.clientWidth) return
    rail.scrollTo({ left: tab.offsetLeft - (rail.clientWidth - tab.clientWidth) / 2, behavior: reduce ? 'auto' : 'smooth' })
  }, [current, reduce])

  if (count < 2) return null
  const { autoplay, running, timed, togglePlay } = timer

  return (
    <div className={`st ${className}`}>
      <style>{`
        .st { --st-gold: #E9AD28; --st-gold-ink: #9A6A06; --st-ink: #0B1D3A; --st-muted: #667085; --st-line: #EAE6DD;
          position: relative; z-index: 1; display: flex; align-items: flex-start; gap: clamp(14px, 1.6vw, 24px); font-family: 'Manrope', sans-serif; }
        .st-play { flex: 0 0 auto; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; margin-top: 2px; border-radius: 50%; border: 1px solid var(--st-line); background: #FFFFFF; color: var(--st-ink); cursor: pointer;
          box-shadow: 0 8px 18px -10px rgba(11,29,58,0.35); transition: background-color 0.2s, color 0.2s; }
        .st-play:hover { background: var(--st-ink); color: #FFFFFF; }
        .st-rail { position: relative; flex: 1; min-width: 0; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: clamp(10px, 1.2vw, 20px); list-style: none; margin: 0; padding: 0; }
        .st-rail > li { position: relative; min-width: 0; }
        .st-tab { position: relative; display: block; width: 100%; padding: 14px 0 6px; border: 0; background: none; text-align: left; cursor: pointer; font-family: inherit; color: var(--st-muted); }
        .st-track { position: absolute; top: 0; left: 0; right: 0; height: 3px; border-radius: 3px; background: var(--st-line); overflow: hidden; }
        .st-tab[aria-current="true"] .st-track { background: rgba(233,173,40,0.3); }
        .st-fill { position: absolute; inset: 0; border-radius: 3px; background: var(--st-gold); transform-origin: left center; transform: scaleX(0); }
        .st-fill.static { transform: scaleX(1); }
        .st-fill.timed { animation: stFill linear forwards; }
        @keyframes stFill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .st-num { display: block; font-size: 12px; font-weight: 700; letter-spacing: 0.12em; color: #A9A396; transition: color 0.3s; font-variant-numeric: tabular-nums; }
        .st-title { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-top: 4px; font-size: 14.5px; font-weight: 600; line-height: 1.35; transition: color 0.3s; }
        .st-sub { display: block; margin-top: 2px; font-size: 13px; font-weight: 500; line-height: 1.35; color: #8A8F9C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .st-tab:hover .st-title { color: var(--st-ink); }
        .st-tab[aria-current="true"] .st-num { color: var(--st-gold-ink); }
        .st-tab[aria-current="true"] .st-title { color: var(--st-ink); font-weight: 700; }
        .st-tab:focus-visible { outline: 3px solid var(--st-gold); outline-offset: 3px; border-radius: 8px; }
        .st-play:focus-visible { outline: 3px solid var(--st-gold); outline-offset: 3px; }

        /* Hover preview above a name (desktop pointers only) */
        .st-peek { position: absolute; left: 50%; bottom: calc(100% + 12px); width: 184px; aspect-ratio: 16 / 10; border-radius: 12px; overflow: hidden; pointer-events: none; opacity: 0;
          transform: translate(-50%, 8px) scale(0.96); transition: opacity 0.25s, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1); box-shadow: 0 18px 36px -16px rgba(11,29,58,0.45); border: 3px solid #FFFFFF; background: #E9E4D8; z-index: 3; }
        .st-peek img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .st-rail > li:first-child .st-peek { left: 0; transform: translate(0, 8px) scale(0.96); }
        .st-rail > li:last-child .st-peek { left: auto; right: 0; transform: translate(0, 8px) scale(0.96); }
        @media (hover: hover) and (min-width: 861px) {
          .st-tab:not([aria-current="true"]):hover .st-peek { opacity: 1; transform: translate(-50%, 0) scale(1); }
          .st-rail > li:first-child .st-tab:not([aria-current="true"]):hover .st-peek,
          .st-rail > li:last-child .st-tab:not([aria-current="true"]):hover .st-peek { transform: translate(0, 0) scale(1); }
        }
        @media (max-width: 1100px) { .st-title { font-size: 13.5px; } }
        @media (max-width: 860px) {
          .st-rail { display: flex; overflow-x: auto; scroll-snap-type: x proximity; scrollbar-width: none; -ms-overflow-style: none; padding-bottom: 2px; }
          .st-rail::-webkit-scrollbar { display: none; }
          .st-rail > li { flex: 0 0 168px; scroll-snap-align: center; }
          .st-peek { display: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .st-play, .st-num, .st-title, .st-peek { transition: none; }
        }
      `}</style>

      <button type="button" className="st-play" onClick={togglePlay}
        aria-label={autoplay ? `Pause automatic ${noun} changes` : `Play automatic ${noun} changes`}>
        <PlayPauseIcon playing={autoplay} />
      </button>
      <ol className="st-rail" ref={railRef}>
        {items.map((it, i) => {
          const active = i === current
          return (
            <li key={it.key ?? i}>
              <button type="button" className="st-tab" onClick={() => onSelect(i)}
                aria-label={`Show ${noun} ${i + 1} of ${count}: ${it.title}`} aria-current={active ? 'true' : undefined}>
                <span className="st-track" aria-hidden="true">
                  {active && (timed ? (
                    <span key={`fill-${current}`} className="st-fill timed"
                      style={{ animationDuration: `${it.duration || duration}ms`, animationPlayState: running ? 'running' : 'paused' }}
                      onAnimationEnd={onNext} />
                  ) : (
                    <span className="st-fill static" />
                  ))}
                </span>
                <span className="st-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span className="st-title" aria-hidden="true">{it.title}</span>
                {it.subtitle && <span className="st-sub" aria-hidden="true">{it.subtitle}</span>}
                {it.thumb && <span className="st-peek" aria-hidden="true"><img src={it.thumb} alt="" loading="lazy" /></span>}
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
