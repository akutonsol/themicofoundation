'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { CAMPAIGN_SEEN_KEY, getDueCampaignPopup } from '@/lib/campaignPopup'

const inter = { fontFamily: "'Manrope', sans-serif" }

// Promotes the brick campaign with an explainer video. Switched on and edited
// in the CMS under "Block Campaign Popup".
export default function BlockCampaignPopup() {
  const pathname = usePathname() || ''
  const [data, setData] = useState(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    let timer
    getDueCampaignPopup(pathname).then(popup => {
      if (cancelled) return
      if (!popup) { setOpen(false); return }
      setData(popup)
      timer = setTimeout(() => setOpen(true), 5000)
    })
    return () => { cancelled = true; clearTimeout(timer) }
  }, [pathname])

  const close = () => {
    setOpen(false)
    try { sessionStorage.setItem(CAMPAIGN_SEEN_KEY, '1') } catch (_) {}
  }

  useEffect(() => {
    if (!open) return
    const onKey = e => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [open])

  const price = data?.project?.price || 190
  const href = data ? `/campaign/${data.project.slug}#donate-blocks` : '#'

  return (
    <AnimatePresence>
      {open && data && (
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
              position: 'relative', width: '100%', maxWidth: 'min(760px, 100%)', maxHeight: '94vh', overflowY: 'auto',
              borderRadius: '26px', textAlign: 'center',
              background: 'radial-gradient(120% 90% at 50% 0%, #1B1D3A 0%, #0A0B1E 48%, #040617 100%)',
              border: '1px solid rgba(255,217,0,0.35)',
              boxShadow: '0 50px 130px rgba(0,0,0,0.75), 0 0 0 6px rgba(255,217,0,0.06), inset 0 1px 0 rgba(255,255,255,0.08)',
            }}
          >
            <div aria-hidden="true" style={{ height: '4px', background: 'linear-gradient(90deg, transparent, #FFD900 30%, #FFF0A8 50%, #FFD900 70%, transparent)' }} />

            <button onClick={close} aria-label="Close"
              style={{ position: 'absolute', top: '18px', right: '18px', width: '36px', height: '36px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.85)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
            </button>

            <div style={{ padding: 'clamp(28px,4vw,40px) clamp(18px,4vw,44px) clamp(24px,3vw,32px)' }}>
              <p style={{ ...inter, fontSize: '12px', fontWeight: 800, color: '#FFD900', letterSpacing: '0.24em', textTransform: 'uppercase', margin: '0 40px 10px' }}>
                {data.eyebrow || 'The Buxton Brick Campaign'}
              </p>
              <h2 style={{ ...inter, fontSize: 'clamp(24px,3.4vw,36px)', fontWeight: 800, letterSpacing: '-0.6px', lineHeight: 1.12, color: '#FFFDF9', margin: '0 0 10px' }}>
                {data.heading || 'Put your name on Buxton'}
              </h2>
              <p style={{ ...inter, fontSize: 'clamp(14px,1.3vw,16px)', lineHeight: 1.65, color: 'rgba(255,253,249,0.72)', maxWidth: '540px', margin: '0 auto 22px' }}>
                {data.message || 'Give a brick, help restore a landmark, and have your name engraved on the Wall of Honour.'}
              </p>

              <div style={{ position: 'relative', aspectRatio: '16 / 9', maxHeight: '46vh', width: '100%', margin: '0 auto', borderRadius: '16px', overflow: 'hidden', background: '#000', border: '1px solid rgba(255,217,0,0.28)', boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}>
                {data.videoUrl ? (
                  // "#t=0.1" makes phones show the first frame when there is no cover image.
                  <video controls playsInline preload="metadata" poster={data.posterUrl || undefined}
                    src={data.posterUrl ? data.videoUrl : `${data.videoUrl}#t=0.1`}
                    style={{ width: '100%', height: '100%', display: 'block', objectFit: 'contain' }} />
                ) : (
                  <img src={data.posterUrl || '/images/campaign/brick.webp'} alt="A Buxton Building brick"
                    style={{ width: '100%', height: '100%', display: 'block', objectFit: data.posterUrl ? 'cover' : 'contain' }} />
                )}
              </div>

              <a href={href} onClick={close}
                style={{ ...inter, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '10px', width: 'min(360px, 100%)', boxSizing: 'border-box', marginTop: '24px', padding: '17px 32px', borderRadius: '100px', background: 'linear-gradient(180deg,#FFE545 0%,#FFD900 100%)', color: '#040617', fontSize: '17px', fontWeight: 800, textDecoration: 'none', boxShadow: '0 14px 34px rgba(255,217,0,0.28)' }}>
                {data.buttonText || 'Donate a Brick'} <span aria-hidden="true">→</span>
              </a>
              <p style={{ ...inter, fontSize: '13px', color: 'rgba(255,253,249,0.55)', margin: '14px 0 0' }}>
                ${price.toLocaleString()} per brick · Secure card donation
              </p>
              <button onClick={close}
                style={{ ...inter, background: 'none', border: 'none', color: 'rgba(255,253,249,0.55)', fontSize: '14px', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer', marginTop: '10px', padding: '6px' }}>
                Maybe later
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
