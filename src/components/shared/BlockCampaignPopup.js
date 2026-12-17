'use client'

import { useState, useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import CoverDialog from './CoverPopup'
import { CAMPAIGN_SEEN_KEY, campaignPopupOpensOn, campaignPopupSeen, getCampaignPopup } from '@/lib/campaignPopup'

const inter = { fontFamily: "'Manrope', sans-serif" }
const OPEN_DELAY = 5000

// Width ÷ height of the uploaded video, so the frame can match it exactly.
function measureVideo(url) {
  return new Promise(resolve => {
    if (!url) return resolve(null)
    const probe = document.createElement('video')
    probe.preload = 'metadata'
    setTimeout(() => resolve(null), OPEN_DELAY + 1000) // slow connection: don't hold the popup back
    probe.onloadedmetadata = () => resolve(probe.videoWidth && probe.videoHeight ? probe.videoWidth / probe.videoHeight : null)
    probe.onerror = () => resolve(null)
    probe.src = url
  })
}

// Starts by itself. Browsers only allow that without sound, so a button turns it on.
function AutoVideo({ src, poster, onRatio }) {
  const ref = useRef(null)
  const [muted, setMuted] = useState(true)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    video.muted = true
    video.play().catch(() => {}) // e.g. battery saver: the play button still works
  }, [src])

  const unmute = () => {
    const video = ref.current
    video.muted = false
    video.currentTime = 0
    video.play().catch(() => {})
  }

  return (
    <>
      <video ref={ref} controls autoPlay muted playsInline preload="auto" poster={poster || undefined} src={src}
        onLoadedMetadata={e => { const { videoWidth: w, videoHeight: h } = e.currentTarget; if (w && h) onRatio(w / h) }}
        onVolumeChange={e => setMuted(e.currentTarget.muted || e.currentTarget.volume === 0)}
        style={{ width: '100%', height: '100%', display: 'block', objectFit: 'contain' }} />
      {muted && (
        <button type="button" onClick={unmute}
          style={{ ...inter, position: 'absolute', right: '12px', bottom: '64px', display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 16px', borderRadius: '100px', border: '1px solid rgba(243,175,25,0.6)', background: 'rgba(4,6,23,0.85)', color: '#F3AF19', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 010 7M18.5 6a9 9 0 010 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
          Tap for sound
        </button>
      )}
    </>
  )
}

// Promotes the brick campaign with an explainer video. Switched on and edited
// in the CMS under "Block Campaign Popup".
export default function BlockCampaignPopup() {
  const pathname = usePathname() || ''
  const [data, setData] = useState(null)
  const [open, setOpen] = useState(false)
  const [dismissed, setDismissed] = useState(false) // closed once: now lives in the side tab
  const [ratio, setRatio] = useState(16 / 9)
  const [wide, setWide] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(min-width: 820px)')
    const update = () => setWide(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    let cancelled = false
    let timer
    getCampaignPopup(pathname).then(popup => {
      if (cancelled) return
      setData(popup)
      if (!popup) { setOpen(false); return }
      const seen = campaignPopupSeen()
      setDismissed(seen)
      const due = Date.now() + OPEN_DELAY
      measureVideo(popup.videoUrl).then(measured => {
        if (cancelled) return
        if (measured) setRatio(measured)
        if (seen || !campaignPopupOpensOn(pathname)) return
        timer = setTimeout(() => setOpen(true), Math.max(0, due - Date.now()))
      })
    })
    return () => { cancelled = true; clearTimeout(timer) }
  }, [pathname])

  const close = () => {
    setOpen(false)
    setDismissed(true)
    try { sessionStorage.setItem(CAMPAIGN_SEEN_KEY, '1') } catch (_) {}
  }

  useEffect(() => {
    if (!open) return
    const onKey = e => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    // Lock the page, not body: body clips sideways overflow, and locking it unsticks the menu bar.
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); root.style.overflow = prev }
  }, [open])

  const price = data?.project?.price || 190
  const href = data ? `/campaign/${data.project.slug}#donate-blocks` : '#'

  // A tall video sits beside the wording on large screens, so it can be big
  // enough to read; otherwise it sits above the button.
  const portrait = ratio < 1
  const side = portrait && wide
  const maxVideoHeight = side ? 'min(86vh, 780px)' : portrait ? '54vh' : '46vh'

  return (
    <>
    <AnimatePresence>
      {dismissed && !open && data && (
        <motion.button
          key="campaign-tab" type="button" className="campaign-tab"
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setOpen(true)}
          aria-label={`Open: ${data.heading || 'Brick campaign'}`}
          style={{ ...inter, position: 'fixed', right: 0, top: '38%', zIndex: 950, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', padding: '14px 9px', borderRadius: '16px 0 0 16px', border: '1px solid rgba(243,175,25,0.55)', borderRight: 'none', background: 'linear-gradient(180deg,#163061 0%,#040617 100%)', color: '#FFFDF9', cursor: 'pointer', boxShadow: '0 14px 34px rgba(4,6,23,0.35)' }}
        >
          <img src="/images/campaign/brick.webp" alt="" className="campaign-tab-brick" style={{ width: '30px', height: 'auto', display: 'block' }} />
          <span className="campaign-tab-text" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', fontSize: '13px', fontWeight: 800, letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>
            {data.buttonText || 'Donate a Brick'}
          </span>
          <span aria-hidden="true" className="campaign-tab-dot" />
        </motion.button>
      )}
    </AnimatePresence>
    <AnimatePresence>
      {open && data && data.coverUrl && <CoverDialog key="campaign-backdrop" data={data} href={href} close={close} />}
      {open && data && !data.coverUrl && (
        <motion.div
          key="campaign-backdrop"
          data-overlay="true"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={close}
          style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(3,4,14,0.86)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(12px,3vw,32px)' }}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-label={data.heading || 'Brick campaign'}
            initial={{ opacity: 0, scale: 0.94, y: 28 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={e => e.stopPropagation()}
            style={{
              position: 'relative', width: '100%', maxWidth: side ? 'min(1040px, 100%)' : 'min(760px, 100%)', maxHeight: '94vh', overflowY: 'auto',
              borderRadius: '26px', textAlign: 'center',
              background: 'radial-gradient(120% 90% at 50% 0%, #163061 0%, #0E2244 48%, #0B1B36 100%)',
              border: '1px solid rgba(243,175,25,0.35)',
              boxShadow: '0 50px 130px rgba(0,0,0,0.75), 0 0 0 6px rgba(243,175,25,0.06), inset 0 1px 0 rgba(255,255,255,0.08)',
            }}
          >
            <div aria-hidden="true" style={{ height: '4px', background: 'linear-gradient(90deg, transparent, #F3AF19 30%, #FFF0A8 50%, #F3AF19 70%, transparent)' }} />

            <button onClick={close} aria-label="Close"
              style={{ position: 'absolute', top: '18px', right: '18px', width: '36px', height: '36px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.85)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
            </button>

            {side ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '36px', padding: '24px 40px 24px 24px' }}>
                <div style={{ position: 'relative', aspectRatio: String(ratio), width: side ? `calc(${maxVideoHeight} * ${ratio})` : `min(100%, calc(${maxVideoHeight} * ${ratio}))`, flexShrink: 0, margin: '0 auto', borderRadius: '16px', overflow: 'hidden', background: '#000', border: '1px solid rgba(243,175,25,0.28)', boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}>
                  {data.videoUrl ? (
                    <AutoVideo src={data.videoUrl} poster={data.posterUrl} onRatio={setRatio} />
                  ) : (
                    <img src={data.posterUrl || '/images/campaign/brick.webp'} alt="A Buxton Building brick"
                      style={{ width: '100%', height: '100%', display: 'block', objectFit: data.posterUrl ? 'cover' : 'contain' }} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ ...inter, fontSize: '12px', fontWeight: 800, color: '#F3AF19', letterSpacing: '0.24em', textTransform: 'uppercase', margin: '0 40px 10px' }}>
                    {data.eyebrow || 'The Buxton Brick Campaign'}
                  </p>
                  <h2 style={{ ...inter, fontSize: 'clamp(24px,3.4vw,36px)', fontWeight: 800, letterSpacing: '-0.6px', lineHeight: 1.12, color: '#FFFDF9', margin: '0 0 10px' }}>
                    {data.heading || 'Put your name on Buxton'}
                  </h2>
                  <p style={{ ...inter, fontSize: 'clamp(14px,1.3vw,16px)', lineHeight: 1.65, color: 'rgba(255,253,249,0.72)', maxWidth: '540px', margin: '0 auto 22px' }}>
                    {data.message || 'Give a brick, help restore a landmark, and have your name engraved on the Miconians Legacy Wall.'}
                  </p>
                  <a href={href} onClick={close} className="cta-donate"
                    style={{ ...inter, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '10px', width: 'min(360px, 100%)', boxSizing: 'border-box', marginTop: '24px', padding: '17px 32px', borderRadius: '100px', background: 'linear-gradient(180deg,#FFE545 0%,#F3AF19 100%)', color: '#040617', fontSize: '17px', fontWeight: 800, textDecoration: 'none', boxShadow: '0 14px 34px rgba(243,175,25,0.28)' }}>
                    {data.buttonText || 'Donate a Brick'} <span aria-hidden="true" className="cta-arrow">→</span>
                  </a>
                  <p style={{ ...inter, display: 'table', fontSize: '15px', fontWeight: 700, color: '#FFF0A8', background: 'rgba(243,175,25,0.12)', border: '1px solid rgba(243,175,25,0.45)', borderRadius: '100px', padding: '9px 18px', margin: '24px auto 0' }}>
                    ${price.toLocaleString()} per brick · Secure card donation
                  </p>
                  <button onClick={close}
                    style={{ ...inter, background: 'none', border: 'none', color: 'rgba(255,253,249,0.55)', fontSize: '14px', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer', display: 'block', margin: '10px auto 0', padding: '6px' }}>
                    Maybe later
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ padding: 'clamp(28px,4vw,40px) clamp(18px,4vw,44px) clamp(24px,3vw,32px)' }}>
                <p style={{ ...inter, fontSize: '12px', fontWeight: 800, color: '#F3AF19', letterSpacing: '0.24em', textTransform: 'uppercase', margin: '0 40px 10px' }}>
                  {data.eyebrow || 'The Buxton Brick Campaign'}
                </p>
                <h2 style={{ ...inter, fontSize: 'clamp(24px,3.4vw,36px)', fontWeight: 800, letterSpacing: '-0.6px', lineHeight: 1.12, color: '#FFFDF9', margin: '0 0 10px' }}>
                  {data.heading || 'Put your name on Buxton'}
                </h2>
                <p style={{ ...inter, fontSize: 'clamp(14px,1.3vw,16px)', lineHeight: 1.65, color: 'rgba(255,253,249,0.72)', maxWidth: '540px', margin: '0 auto 22px' }}>
                  {data.message || 'Give a brick, help restore a landmark, and have your name engraved on the Miconians Legacy Wall.'}
                </p>
                <div style={{ position: 'relative', aspectRatio: String(ratio), width: side ? `calc(${maxVideoHeight} * ${ratio})` : `min(100%, calc(${maxVideoHeight} * ${ratio}))`, flexShrink: 0, margin: '0 auto', borderRadius: '16px', overflow: 'hidden', background: '#000', border: '1px solid rgba(243,175,25,0.28)', boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}>
                  {data.videoUrl ? (
                    <AutoVideo src={data.videoUrl} poster={data.posterUrl} onRatio={setRatio} />
                  ) : (
                    <img src={data.posterUrl || '/images/campaign/brick.webp'} alt="A Buxton Building brick"
                      style={{ width: '100%', height: '100%', display: 'block', objectFit: data.posterUrl ? 'cover' : 'contain' }} />
                  )}
                </div>
                <a href={href} onClick={close} className="cta-donate"
                  style={{ ...inter, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '10px', width: 'min(360px, 100%)', boxSizing: 'border-box', marginTop: '24px', padding: '17px 32px', borderRadius: '100px', background: 'linear-gradient(180deg,#FFE545 0%,#F3AF19 100%)', color: '#040617', fontSize: '17px', fontWeight: 800, textDecoration: 'none', boxShadow: '0 14px 34px rgba(243,175,25,0.28)' }}>
                  {data.buttonText || 'Donate a Brick'} <span aria-hidden="true" className="cta-arrow">→</span>
                </a>
                <p style={{ ...inter, display: 'table', fontSize: '15px', fontWeight: 700, color: '#FFF0A8', background: 'rgba(243,175,25,0.12)', border: '1px solid rgba(243,175,25,0.45)', borderRadius: '100px', padding: '9px 18px', margin: '24px auto 0' }}>
                  ${price.toLocaleString()} per brick · Secure card donation
                </p>
                <button onClick={close}
                  style={{ ...inter, background: 'none', border: 'none', color: 'rgba(255,253,249,0.55)', fontSize: '14px', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer', display: 'block', margin: '10px auto 0', padding: '6px' }}>
                  Maybe later
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  )
}
