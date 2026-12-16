'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useSiteEmail from '@/lib/useSiteEmail'
import { client, urlFor } from '@/sanity/lib/sanity'
import { staticFaqs } from './FAQ'

// Three side-by-side panels: other ways to give (left), how to give offline (centre),
// donation FAQs and a call-out (right). All wording and details here are the site's own:
// the bank and in-person details match the donate form, the FAQ answers come from FAQ.js.

const C = {
  white:    '#FFFFFF',
  ivory:    '#FFF9EC',
  ink:      '#171717',
  navy:     '#243F83',
  muted:    '#777777',
  divider:  '#E5E5E5',
  lavender: '#E9EAFE',
  page:     '#FDFCFA',
}

const sans  = { fontFamily: "'Manrope', sans-serif" }
const serif = { fontFamily: "'Playfair Display', Georgia, serif" }

// Questions shown in the panel, picked by id from the home page FAQ list.
const FAQ_IDS = [3, 4, 5]

// Bank deposit details as published on the donate form (Buxton restoration account).
const BANK = [
  ['Recipient / Beneficiary Name', 'Mico Heritage Enterprise, BNS New Kingston'],
  ['Account Number', '10006017'],
  ['SWIFT/BIC Code', 'NOSCJMKN'],
  ['Bank Transit Number', '50575'],
]

function Chevron() {
  return (
    <svg className="mwg-chev" width="11" height="11" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M5 2.5L9.5 7L5 11.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// Fine line illustrations, one soft accent each, all drawn on the same 96px box.
const stroke = { stroke: C.ink, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
const ART = {
  online: (
    <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <path d="M20 66c8 8 20 10 30 6l18-8c4-2 6-6 4-9-2-3-6-3-9-1l-12 6" {...stroke}/>
      <path d="M12 58l10-6c6-4 13-4 19 0l10 5c3 2 2 6-2 6H38" {...stroke}/>
      <rect x="40" y="18" width="34" height="22" rx="4" fill="#C9D1F4" {...stroke}/>
      <path d="M40 25H74" {...stroke}/>
      <path d="M46 33h8" {...stroke}/>
    </svg>
  ),
  corporate: (
    <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <path d="M18 78V30l22-10v58M40 78V38h38v40" {...stroke}/>
      <path d="M12 78h72" {...stroke}/>
      <rect x="48" y="46" width="8" height="8" fill="#C9D1F4" {...stroke}/>
      <rect x="62" y="46" width="8" height="8" fill="#C9D1F4" {...stroke}/>
      <rect x="48" y="60" width="8" height="8" fill="#F4C3AE" {...stroke}/>
      <rect x="62" y="60" width="8" height="8" fill="#C9D1F4" {...stroke}/>
      <path d="M26 36h6M26 46h6M26 56h6M26 66h6" {...stroke}/>
    </svg>
  ),
  planned: (
    <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <path d="M30 34c-8 2-12 10-10 18l6 18c2 5 7 8 12 7l10-3" {...stroke}/>
      <path d="M66 34c8 2 12 10 10 18l-6 18c-2 5-7 8-12 7l-10-3" {...stroke}/>
      <path d="M30 34c2-6 8-8 12-4M66 34c-2-6-8-8-12-4" {...stroke}/>
      <path d="M48 68s-13-8-13-17a7 7 0 0 1 13-3 7 7 0 0 1 13 3c0 9-13 17-13 17z" fill="#F4C3AE" {...stroke}/>
    </svg>
  ),
  pledge: (
    <svg width="96" height="96" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <rect x="18" y="22" width="60" height="56" rx="6" fill="#FFFFFF" {...stroke}/>
      <path d="M18 36h60M32 16v12M64 16v12" {...stroke}/>
      <circle cx="34" cy="50" r="4" fill="#C9D1F4" {...stroke}/>
      <circle cx="48" cy="50" r="4" fill="#C9D1F4" {...stroke}/>
      <circle cx="62" cy="50" r="4" fill="#F4C3AE" {...stroke}/>
      <circle cx="34" cy="64" r="4" fill="#C9D1F4" {...stroke}/>
      <circle cx="48" cy="64" r="4" {...stroke}/>
    </svg>
  ),
}

const WAYS = [
  { art: ART.online,    title: 'Give online',      href: '/donate',
    desc: 'Make a one-time or monthly gift by card to support our projects, scholarships and community programs.',
    link: 'Donate now' },
  { art: ART.corporate, title: 'Corporate giving', href: '/workwithus',
    desc: 'Have a project in mind? Partner with us as a sponsor and our team will be in touch.',
    link: 'Become our sponsor' },
  { art: ART.planned,   title: 'Planned giving',   href: '/endowments',
    desc: 'Establish a named endowment fund that supports The Mico Foundation in perpetuity.',
    link: 'Learn more about endowments' },
  { art: ART.pledge,    title: 'Make a pledge',    href: '/pledge',
    desc: 'Commit to give over time, in installments: monthly, quarterly or annually.',
    link: 'Make a pledge' },
]

function FaqItem({ q, a, open, onToggle, id }) {
  return (
    <div style={{ borderBottom: `1px solid ${C.divider}` }}>
      <button type="button" className="mwg-q" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <span>{q}</span>
        <span className="mwg-plus" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M2 7H12" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/>
            {!open && <path d="M7 2V12" stroke="#fff" strokeWidth="2.2" strokeLinecap="round"/>}
          </svg>
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={id} role="region" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: 'easeOut' }} style={{ overflow: 'hidden' }}>
            <p style={{ ...sans, fontSize: '16px', lineHeight: 1.65, color: C.muted, margin: '0 0 18px', paddingRight: '46px' }}>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function WaysToDonate() {
  const email = useSiteEmail()
  const [openFaq, setOpenFaq] = useState(null)
  const [photo, setPhoto] = useState(null)

  // The call-out reuses a photo the Foundation already chose for the Community section.
  useEffect(() => {
    client.fetch(`*[_type == "communityImpact"][0].photoRightTop`)
      .then((img) => { if (img?.asset) setPhoto(urlFor(img).width(700).url()) })
      .catch(() => {})
  }, [])

  const faqs = FAQ_IDS.map((id) => staticFaqs.find((f) => f.id === id)).filter(Boolean)

  return (
    <section style={{ backgroundColor: C.page }} aria-labelledby="mwg-left-title">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;700;800&family=Playfair+Display:wght@700&display=swap');
        .mwg-wrap { max-width: 1450px; margin: 0 auto; padding: clamp(56px, 7vw, 104px) clamp(20px, 4vw, 56px); }
        .mwg-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(24px, 3.6vw, 56px); align-items: stretch; }
        .mwg-panel { border-radius: 32px; box-shadow: 0 2px 6px rgba(23,23,23,0.04), 0 18px 48px rgba(23,23,23,0.07); height: 800px; display: flex; flex-direction: column; overflow: hidden; }
        .mwg-scroll { flex: 1; overflow-y: auto; scrollbar-width: none; -ms-overflow-style: none; padding: clamp(30px, 3vw, 46px); }
        .mwg-scroll::-webkit-scrollbar { display: none; }
        .mwg-caps { display: inline-flex; align-items: center; gap: 8px; font-family: 'Manrope', sans-serif; font-size: 13px; font-weight: 800; letter-spacing: 0.13em; text-transform: uppercase; color: ${C.navy}; text-decoration: none; }
        .mwg-chev { transition: transform .2s ease; }
        .mwg-caps:hover .mwg-chev, .mwg-caps:focus-visible .mwg-chev { transform: translateX(4px); }
        .mwg-caps:focus-visible, .mwg-q:focus-visible { outline: 2px solid ${C.navy}; outline-offset: 4px; border-radius: 4px; }
        .mwg-way { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 34px 0; }
        .mwg-way + .mwg-way { border-top: 1px solid ${C.divider}; }
        .mwg-q { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 18px; background: none; border: 0; padding: 20px 0; cursor: pointer; text-align: left; font-family: 'Manrope', sans-serif; font-size: 18px; line-height: 1.4; color: ${C.ink}; }
        .mwg-plus { flex-shrink: 0; width: 30px; height: 30px; border-radius: 50%; background: ${C.navy}; display: flex; align-items: center; justify-content: center; }
        .mwg-bank { margin: 18px 0 0; padding: 0; list-style: none; }
        .mwg-bank li { font-family: 'Manrope', sans-serif; font-size: 16px; line-height: 1.55; color: ${C.ink}; padding: 8px 0; border-top: 1px solid #EFE6D0; }
        .mwg-bank li:first-child { border-top: none; }
        .mwg-bank span { display: block; font-size: 13px; font-weight: 700; letter-spacing: 0.04em; color: ${C.muted}; }
        @media (max-width: 1199px) {
          .mwg-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .mwg-grid > :last-child { grid-column: 1 / -1; }
          /* Tablets: panels grow to fit their content, so nothing is hidden in an inner scroll */
          .mwg-panel { height: auto; }
          .mwg-scroll { overflow: visible; }
        }
        @media (max-width: 767px) {
          .mwg-grid { grid-template-columns: 1fr; }
          .mwg-panel { height: auto; border-radius: 26px; }
          .mwg-scroll { overflow: visible; padding: 30px 24px; }
        }
      `}</style>

      <div className="mwg-wrap">
        <div className="mwg-grid">

          {/* LEFT: more ways to give */}
          <motion.div className="mwg-panel" style={{ background: C.white }}
            initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.55 }}>
            <div className="mwg-scroll">
              <h2 id="mwg-left-title" style={{ ...sans, fontWeight: 300, fontSize: 'clamp(30px, 2.4vw, 36px)', lineHeight: 1.2, color: C.ink, margin: '0 0 6px', letterSpacing: '-0.4px' }}>
                More ways to give
              </h2>
              {WAYS.map((w) => (
                <div key={w.title} className="mwg-way">
                  {w.art}
                  <h3 style={{ ...sans, fontWeight: 700, fontSize: 'clamp(21px, 1.7vw, 24px)', lineHeight: 1.25, color: C.ink, margin: '16px 0 10px' }}>{w.title}</h3>
                  <p style={{ ...sans, fontSize: '17px', lineHeight: 1.6, color: C.ink, margin: '0 0 16px', maxWidth: '30ch' }}>{w.desc}</p>
                  <a href={w.href} className="mwg-caps">{w.link}<Chevron /></a>
                </div>
              ))}
            </div>
          </motion.div>

          {/* CENTRE: giving offline */}
          <motion.div className="mwg-panel" style={{ background: C.ivory }}
            initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.55, delay: 0.08 }}>
            <div className="mwg-scroll">
              <h2 style={{ ...sans, fontWeight: 300, fontSize: 'clamp(30px, 2.8vw, 42px)', lineHeight: 1.16, color: C.ink, margin: '0 0 30px', letterSpacing: '-0.8px' }}>
                Give by bank deposit or in person
              </h2>
              <div style={{ height: '1.5px', background: C.ink }} />

              <div style={{ padding: '30px 0 32px' }}>
                <h3 style={{ ...sans, fontWeight: 700, fontSize: 'clamp(22px, 1.8vw, 26px)', lineHeight: 1.3, color: C.ink, margin: '0 0 14px' }}>Donate by bank deposit</h3>
                <p style={{ ...sans, fontSize: '18px', lineHeight: 1.65, color: C.ink, margin: 0 }}>
                  Gifts to the Buxton restoration can be deposited directly to the account below.
                </p>
                <ul className="mwg-bank">
                  {BANK.map(([k, v]) => <li key={k}><span>{k}</span>{v}</li>)}
                </ul>
              </div>

              <div style={{ height: '1px', background: C.divider }} />

              <div style={{ padding: '30px 0 32px' }}>
                <h3 style={{ ...sans, fontWeight: 700, fontSize: 'clamp(22px, 1.8vw, 26px)', lineHeight: 1.3, color: C.ink, margin: '0 0 14px' }}>Donate in person</h3>
                <p style={{ ...sans, fontSize: '18px', lineHeight: 1.65, color: C.ink, margin: 0 }}>
                  Contact our team at <a href={`mailto:${email}`} style={{ color: C.navy, fontWeight: 600 }}>{email}</a> to arrange an in-person donation at The Mico University College, Kingston, Jamaica. Office hours are Monday to Friday, 8:00 AM to 4:00 PM.
                </p>
              </div>
            </div>
          </motion.div>

          {/* RIGHT: FAQs and call-out */}
          <motion.div className="mwg-panel" style={{ background: C.white }}
            initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.55, delay: 0.16 }}>
            <div className="mwg-scroll">
              <h2 style={{ ...serif, fontWeight: 700, fontSize: 'clamp(28px, 2.2vw, 32px)', lineHeight: 1.2, color: C.navy, margin: '0 0 8px' }}>Donate FAQs</h2>
              <div>
                {faqs.map((f, i) => (
                  <FaqItem key={f.id} id={`mwg-faq-${f.id}`} q={f.q} a={f.a}
                    open={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? null : i)} />
                ))}
              </div>
              <div style={{ textAlign: 'center', margin: '26px 0 0' }}>
                <a href="#faq" className="mwg-caps">See all FAQs<Chevron /></a>
              </div>
              <div style={{ height: '1.5px', background: C.ink, margin: '30px 0 34px' }} />

              <div style={{ background: C.lavender, borderRadius: '6px', padding: '30px 28px 28px' }}>
                <h3 style={{ ...serif, fontWeight: 700, fontSize: 'clamp(26px, 2vw, 30px)', lineHeight: 1.2, color: C.navy, margin: '0 0 14px' }}>More ways to support</h3>
                <p style={{ ...sans, fontSize: '17px', lineHeight: 1.6, color: C.ink, margin: '0 0 16px' }}>
                  Join The Mico Community to stay connected, receive updates and support the work of The Mico Foundation.
                </p>
                <a href="/community" className="mwg-caps">Learn more<Chevron /></a>
                {photo && (
                  <img src={photo} alt="" loading="lazy" style={{ display: 'block', width: '100%', height: '170px', objectFit: 'cover', marginTop: '24px' }} />
                )}
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
