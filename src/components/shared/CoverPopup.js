'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

const font = { fontFamily: "'Manrope', 'Lato', sans-serif" }

// The explainer video in a small round frame that sits on the artwork.
// It starts by itself, with sound if the browser allows it (otherwise silently). When it reaches
// the end it plays again from the start without sound, and keeps looping silently. The speaker
// button restarts it with sound; after that play it goes back to looping silently.
function CircleVideo({ src, poster, x, y, size }) {
  const ref = useRef(null)
  const [muted, setMuted] = useState(true)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    // Try with sound first. Browsers only allow that after the visitor has clicked or tapped on the
    // site; if it is refused, fall back to playing silently (the speaker button turns the sound on).
    video.muted = false
    video.play().then(() => setMuted(false)).catch(() => {
      video.muted = true
      setMuted(true)
      video.play().catch(() => setPlaying(false)) // e.g. battery saver: tapping the circle still plays it
    })
  }, [src])

  const toggleSound = e => {
    e.stopPropagation()
    const video = ref.current
    if (muted) { video.muted = false; video.currentTime = 0; video.play().catch(() => {}); setMuted(false) }
    else { video.muted = true; setMuted(true) }
  }
  // Loop silently after each full play (a native `loop` would never fire `ended`, so we restart here).
  const replaySilently = () => {
    const video = ref.current
    if (!video) return
    video.muted = true
    setMuted(true)
    video.currentTime = 0
    video.play().catch(() => setPlaying(false))
  }
  const togglePlay = () => {
    const video = ref.current
    if (video.paused || video.ended) video.play().catch(() => {})
    else video.pause()
  }

  return (
    <div
      style={{
        position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${size}%`, aspectRatio: '1', transform: 'translate(-50%, -50%)',
        borderRadius: '50%', overflow: 'hidden', background: '#0A0B1E', cursor: 'pointer',
        border: 'clamp(2px, 0.35cqw, 5px) solid #E8C766',
        boxShadow: '0 10px 34px rgba(0,0,0,0.5), 0 0 0 clamp(3px,0.6cqw,8px) rgba(232,199,102,0.28)',
      }}
      onClick={togglePlay}
    >
      <video ref={ref} playsInline preload="auto" poster={poster || undefined} src={src}
        onVolumeChange={e => setMuted(e.currentTarget.muted)} onPlay={() => setPlaying(true)} onPause={e => { if (!e.currentTarget.ended) setPlaying(false) }} onEnded={replaySilently}
        aria-label="Explainer video"
        style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover' }} />
      {!playing && (
        <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.35)' }}>
          <svg width="34%" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z" /></svg>
        </span>
      )}
      <button type="button" onClick={toggleSound} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        style={{ position: 'absolute', left: '50%', bottom: '7%', transform: 'translateX(-50%)', width: '24%', aspectRatio: '1', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.5)', background: 'rgba(4,6,23,0.72)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 }}>
        <svg width="58%" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor" />
          {muted
            ? <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            : <path d="M15.5 8.5a5 5 0 010 7M18.5 6a9 9 0 010 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />}
        </svg>
      </button>
    </div>
  )
}

function Buttons({ label, dismissLabel, href, close, overlay }) {
  const primary = {
    ...font, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', textDecoration: 'none', fontWeight: 800,
    color: '#1B1606', background: 'linear-gradient(180deg, #D4B063 0%, #B8923F 100%)', cursor: 'pointer',
    boxShadow: '0 6px 18px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.35)',
    ...(overlay
      ? { fontSize: 'clamp(12px, 1.9cqw, 26px)', padding: '1.5cqw 3.2cqw', borderRadius: '1.1cqw' }
      : { fontSize: '17px', padding: '15px 30px', borderRadius: '12px', flex: '1 1 auto' }),
  }
  const later = {
    ...font, whiteSpace: 'nowrap', background: 'none', border: 'none', cursor: 'pointer', color: '#fff', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: '0.25em',
    fontSize: overlay ? 'clamp(11px, 1.7cqw, 22px)' : '15px', padding: overlay ? '0.5cqw' : '10px 4px',
    textShadow: overlay ? '0 1px 6px rgba(0,0,0,0.6)' : 'none',
  }
  return (
    <>
      <a href={href} onClick={close} className="cover-give" style={primary}>{label}</a>
      <button type="button" onClick={close} style={later}>{dismissLabel}</button>
    </>
  )
}

// The popup when a finished cover image (artwork with all its wording) has been uploaded in the CMS.
export default function CoverDialog({ data, href, close }) {
  const ratio = data.coverRatio || 16 / 9
  const [desk, setDesk] = useState(true)

  useEffect(() => {
    const q = window.matchMedia('(min-width: 700px)')
    const update = () => setDesk(q.matches)
    update()
    q.addEventListener('change', update)
    return () => q.removeEventListener('change', update)
  }, [])

  const label = data.buttonText && data.buttonText !== 'Donate a Brick' ? data.buttonText : 'Give your brick'
  const dismissLabel = data.dismissText || 'Maybe later'
  const vx = data.videoX ?? 47
  const vy = data.videoY ?? 24
  const vs = data.videoSize ?? 15
  const size = desk ? vs : Math.max(vs, 17)

  return (
    <motion.div
      key="campaign-backdrop"
      data-overlay="true"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={close}
      style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(3,4,14,0.86)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(14px, 3vw, 32px)', overflowY: 'auto' }}
    >
      <motion.div
        role="dialog" aria-modal="true" aria-label={data.heading || 'Give a brick for Buxton'}
        initial={{ opacity: 0, scale: 0.94, y: 28 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
        style={{ position: 'relative', width: `min(1120px, 100%, calc(88vh * ${ratio}))`, margin: desk ? 'auto' : '46px auto 0' }}
      >
        <button onClick={close} aria-label="Close"
          style={{ position: 'absolute', top: desk ? '-14px' : '-46px', right: desk ? '-14px' : '0', zIndex: 5, width: '36px', height: '36px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(4,6,23,0.85)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
        </button>

        <div style={{ position: 'relative', containerType: 'inline-size', borderRadius: desk ? 'clamp(14px, 2cqw, 24px)' : '14px 14px 0 0', overflow: 'hidden', boxShadow: '0 40px 110px rgba(0,0,0,0.7)', background: '#0A0B1E' }}>
          <img src={data.coverUrl} alt={data.heading || 'Give a brick for Buxton'} style={{ display: 'block', width: '100%', height: 'auto' }} />
          {data.videoUrl && <CircleVideo src={data.videoUrl} poster={data.posterUrl} x={vx} y={vy} size={size} />}
          {desk && (
            <div style={{ position: 'absolute', left: '66%', top: '77%', width: '32%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2.6cqw' }}>
              <Buttons label={label} dismissLabel={dismissLabel} href={href} close={close} overlay />
            </div>
          )}
        </div>

        {!desk && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '10px 18px', padding: '16px', background: '#0A0B1E', borderRadius: '0 0 14px 14px' }}>
            <Buttons label={label} dismissLabel={dismissLabel} href={href} close={close} />
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
