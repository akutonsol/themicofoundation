'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { client, queries } from '@/sanity/lib/sanity'
import { getDueCampaignPopup } from '@/lib/campaignPopup'

// Fallback artwork if no logo is set in the CMS — drop at /public/images/mico-190-years.png
const FALLBACK_LOGO = '/images/mico-190-years.png'
const DEFAULT_DESC = 'Join us as Mico University College proudly celebrates 190 years of excellence in education, leadership, and nation-building.'

export default function AnniversaryPopup() {
  const pathname = usePathname() || ''
  // Not on the embeddable wall or the Mucfa upload page.
  const skip = pathname.startsWith('/embed') || pathname.startsWith('/mucfa')
  const [open, setOpen]   = useState(false)
  const [imgOk, setImgOk] = useState(true)
  const [data, setData]   = useState(null)

  useEffect(() => {
    if (skip) return
    let cancelled = false
    let timer
    async function load() {
      let cms = null
      try { cms = await client.fetch(queries.anniversaryPopup) } catch (_) {}
      // Shown only when the CMS says ON. Switched off, or unreadable: nothing.
      if (cancelled || cms?.enabled !== true) return
      setData(cms)

      let seen = false
      try { seen = sessionStorage.getItem('mf_190_seen') === '1' } catch (_) {}
      if (seen) return
      // The campaign popup goes first; this one then waits for a later visit.
      if (await getDueCampaignPopup(window.location.pathname)) return
      if (cancelled) return
      timer = setTimeout(() => setOpen(true), 5000)
    }
    load()
    return () => { cancelled = true; clearTimeout(timer) }
  }, [skip])

  const close = () => {
    setOpen(false)
    try { sessionStorage.setItem('mf_190_seen', '1') } catch (_) {}
  }

  useEffect(() => {
    if (!open) return
    const onKey = e => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [open])

  const inter = { fontFamily: "'Manrope', sans-serif" }
  const logo       = data?.logoUrl || FALLBACK_LOGO
  const eyebrow    = data?.eyebrow || 'Honouring Our Legacy · 1836–2026'
  const description= data?.description || DEFAULT_DESC
  const buttonText = data?.buttonText || 'Learn More'
  // Only pages on this site, web addresses and email links are followed.
  const link       = data?.buttonLink?.trim() || ''
  const buttonLink = /^(\/(?!\/)|https?:\/\/|mailto:)/.test(link) ? link : '/anniversary'

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="anniv-backdrop"
          data-overlay="true"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={close}
          style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.82)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'clamp(16px,4vw,40px)' }}
        >
          <motion.div
            key="anniv-card"
            initial={{ opacity: 0, scale: 0.9, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={e => e.stopPropagation()}
            style={{
              position: 'relative', width: '100%', maxWidth: '540px',
              background: '#000000',
              borderRadius: '24px', padding: 'clamp(36px,5vw,52px) clamp(24px,4vw,44px)',
              textAlign: 'center', boxShadow: '0 40px 110px rgba(0,0,0,0.7)',
              border: '1px solid rgba(245,183,0,0.45)',
            }}
          >
            {/* Close */}
            <button onClick={close} aria-label="Close"
              style={{ position: 'absolute', top: '16px', right: '16px', width: '36px', height: '36px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.85)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
            </button>

            {/* Logo (no title) */}
            {imgOk ? (
              <img
                src={logo}
                alt="The Mico University College — 190 Years"
                onError={() => setImgOk(false)}
                style={{ width: 'clamp(200px,46vw,280px)', height: 'auto', objectFit: 'contain', margin: '0 auto 22px', display: 'block' }}
              />
            ) : (
              <div style={{ margin: '0 auto 22px', width: 'fit-content' }}>
                <p style={{ ...inter, fontSize: '64px', fontWeight: 800, color: '#F3AF19', lineHeight: 1, margin: 0 }}>190</p>
                <p style={{ ...inter, fontSize: '18px', fontWeight: 700, color: '#F3AF19', letterSpacing: '0.2em', margin: '4px 0 0' }}>YEARS</p>
              </div>
            )}

            <p style={{ ...inter, fontSize: '12px', fontWeight: 700, color: '#F5B700', letterSpacing: '0.22em', textTransform: 'uppercase', margin: '0 0 14px' }}>
              {eyebrow}
            </p>

            <p style={{ ...inter, fontSize: 'clamp(15px,1.4vw,17px)', color: 'rgba(255,255,255,0.78)', lineHeight: 1.7, margin: '0 0 28px' }}>
              {description}
            </p>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href={buttonLink} onClick={close}
                style={{ ...inter, display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#F3AF19', color: '#040617', fontSize: '15px', fontWeight: 700, padding: '14px 30px', borderRadius: '12px', textDecoration: 'none' }}>
                {buttonText}
              </a>
              <button onClick={close}
                style={{ ...inter, backgroundColor: 'transparent', color: 'rgba(255,255,255,0.6)', fontSize: '15px', fontWeight: 600, padding: '14px 22px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.18)', cursor: 'pointer' }}>
                Maybe later
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
