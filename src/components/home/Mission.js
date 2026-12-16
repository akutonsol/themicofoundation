'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import DonateButton from '@/components/ui/DonateButton'
import { client, queries } from '@/sanity/lib/sanity'
import CoreValues from './CoreValues'

const DEFAULT_MISSION = "We manage and grow Mico Foundation's assets and infrastructure to support the university's needs, benefit students and staff, and preserve the legacy of the Lady Mico Trust."
const DEFAULT_VISION  = "To be the leading trust institution advancing educational excellence and opportunity across Jamaica and the Caribbean, while safeguarding the enduring legacy of The Mico for generations to come."

const inter = { fontFamily: "'Manrope', sans-serif" };

export default function Mission() {
  const [missionText, setMissionText] = useState(DEFAULT_MISSION)
  const [visionText,  setVisionText]  = useState(DEFAULT_VISION)

  useEffect(() => {
    async function load() {
      try {
        const data = await client.fetch(queries.mission)
        if (data?.missionStatement) setMissionText(data.missionStatement)
        if (data?.visionStatement)  setVisionText(data.visionStatement)
      } catch (e) { /* keep defaults */ }
    }
    load()
  }, [])

  return (
    <>
    <section style={{ backgroundColor: '#FFFDF9', overflow: 'hidden', position: 'relative' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=inter:wght@400;600;800&family=inter:wght@400&display=swap');

        .mission-desktop, .mission-mobile { position: relative; z-index: 1; }

        /* ── DESKTOP ── */
        .mission-desktop {
          display: flex;
          flex-direction: column;
          gap: clamp(18px, 1.8vw, 26px);
          max-width: 1860px;
          margin: 0 auto;
          padding: clamp(56px, 7vw, 80px) clamp(24px, 4vw, 64px);
        }
        .mission-split { display: grid; grid-template-columns: 1fr 1fr; overflow: hidden; }
        .mission-half { padding: clamp(34px, 3.6vw, 60px); display: flex; flex-direction: column; justify-content: center; gap: 24px; }
        .mission-half-black { background: #050608; }
        .mission-half-gold  { background: #f3af19; }
        .mission-mobile { display: none; }

        /* ── TABLET / small laptop (769–1100px) ── */
        @media (max-width: 1100px) {
          .mission-split { grid-template-columns: 1fr; }
        }

        /* ── MOBILE (≤768px) ── */
        @media (max-width: 768px) {
          .mission-desktop { display: none !important; }
          .mission-mobile  { display: flex !important; }
        }
      `}</style>

      {/* Jamaican-vibe decorative glows */}
      <div style={{ position: 'absolute', top: '-140px', left: '-120px', width: '440px', height: '440px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(26,140,74,0.12) 0%, rgba(26,140,74,0) 70%)', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '-160px', right: '-130px', width: '520px', height: '520px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,183,0,0.14) 0%, rgba(245,183,0,0) 70%)', pointerEvents: 'none', zIndex: 0 }} />

      {/* ════════════════════════════════
          DESKTOP
      ════════════════════════════════ */}
      <div className="mission-desktop">

        {/* Mission (black) + Vision (gold) split panel */}
        <motion.div
          className="mission-split"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          {/* LEFT — black: Mission + buttons */}
          <div className="mission-half mission-half-black">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', backgroundColor: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '100px', padding: '8px 18px', width: 'fit-content' }}>
              <span style={{ display: 'inline-flex', gap: '4px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#1A8C4A' }} />
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#F5B700' }} />
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#FFFFFF' }} />
              </span>
              <span style={{ ...inter, fontSize: '13px', fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Rooted in Jamaican Heritage
              </span>
            </div>

            <div>
              <h2 style={{ ...inter, fontSize: 'clamp(30px, 3vw, 44px)', fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.5px', lineHeight: 1.1, margin: '0 0 16px' }}>
                Our <span style={{ color: '#5EDA71' }}>Mission</span>
              </h2>
              <p style={{ ...inter, fontSize: 'clamp(17px, 1.15vw, 20px)', fontWeight: 400, color: 'rgba(255,255,255,0.78)', letterSpacing: '0.1px', lineHeight: 1.7, margin: 0, textAlign: 'justify' }}>
                {missionText}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', marginTop: '8px' }}>
              <DonateButton text="Read Our Story" href="/about" />
              <a href="/endowments" style={{ ...inter, display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(255,255,255,0.1)', color: '#FFFFFF', fontSize: '14px', fontWeight: 600, height: '46px', padding: '0 24px', borderRadius: '14px', textDecoration: 'none', whiteSpace: 'nowrap', border: '1px solid rgba(255,255,255,0.18)' }}>
                Become Endowment
              </a>
            </div>
          </div>

          {/* RIGHT — gold: Vision */}
          <div className="mission-half mission-half-gold">
            <div>
              <h2 style={{ ...inter, fontSize: 'clamp(30px, 3vw, 44px)', fontWeight: 700, color: '#040617', letterSpacing: '-0.5px', lineHeight: 1.1, margin: '0 0 16px' }}>
                Our Vision
              </h2>
              <p style={{ ...inter, fontSize: 'clamp(17px, 1.15vw, 20px)', fontWeight: 600, color: '#040617', letterSpacing: '0.1px', lineHeight: 1.7, margin: 0, textAlign: 'justify' }}>
                {visionText}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ════════════════════════════════
          MOBILE — from Figma 374:33738 + 376:33979
      ════════════════════════════════ */}
      <div className="mission-mobile" style={{ flexDirection: 'column', gap: '40px', padding: '48px 24px' }}>

        {/* Text + buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.6 }}
          style={{ display: 'flex', flexDirection: 'column', gap: '32px', width: '100%' }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', backgroundColor: '#FFFFFF', border: '1px solid rgba(4,6,23,0.07)', borderRadius: '100px', padding: '8px 16px', boxShadow: 'var(--shadow-1)', marginBottom: '18px' }}>
              <span style={{ display: 'inline-flex', gap: '4px' }}>
                <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#1A8C4A' }} />
                <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#F5B700' }} />
                <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#040617' }} />
              </span>
              <span style={{ ...inter, fontSize: '12px', fontWeight: 700, color: '#040617', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Rooted in Jamaican Heritage
              </span>
            </div>
          </div>
          {/* Mission — black */}
          <div style={{ background: '#050608', borderRadius: '20px', padding: '28px 24px' }}>
            <h2 style={{ ...inter, fontSize: '32px', fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.5px', lineHeight: 1.15, margin: '0 0 12px' }}>
              Our <span style={{ color: '#5EDA71' }}>Mission</span>
            </h2>
            <p style={{ ...inter, fontSize: '18px', color: 'rgba(255,255,255,0.78)', lineHeight: 1.65, margin: 0, textAlign: 'justify' }}>
              {missionText}
            </p>
          </div>
          {/* Vision — gold */}
          <div style={{ background: '#f3af19', borderRadius: '20px', padding: '28px 24px' }}>
            <h2 style={{ ...inter, fontSize: '32px', fontWeight: 700, color: '#040617', letterSpacing: '-0.5px', lineHeight: 1.15, margin: '0 0 12px' }}>
              Our Vision
            </h2>
            <p style={{ ...inter, fontSize: '18px', fontWeight: 600, color: '#040617', lineHeight: 1.65, margin: 0, textAlign: 'justify' }}>
              {visionText}
            </p>
          </div>
          {/* Full-width stacked buttons — Figma 374:33738 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <a href="/about" style={{ ...inter, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', backgroundColor: '#FFD900', color: '#040617', fontSize: '14px', fontWeight: 600, height: '46px', borderRadius: '14px', textDecoration: 'none', width: '100%' }}>
              Read Our Story
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', flexShrink: 0 }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </span>
            </a>
            <a href="/endowments" style={{ ...inter, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF7CC', color: '#040617', fontSize: '14px', fontWeight: 600, height: '46px', borderRadius: '14px', textDecoration: 'none', width: '100%' }}>
              Become Endowment
            </a>
          </div>
        </motion.div>

      </div>
    </section>
    {/* Outside the section above: its overflow:hidden would stop the pinned scroll */}
    <CoreValues />
    </>
  )
}