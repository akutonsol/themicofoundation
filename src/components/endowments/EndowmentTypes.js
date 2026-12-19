'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { client, queries } from '@/sanity/lib/sanity'

const inter = { fontFamily: "'Manrope', sans-serif" }

const staticTypes = [
  { id: 0, title: 'Student Support', desc: 'Providing financial assistance to deserving students for tuition, housing, meals, and essential living expenses.', icon: '✦' },
  { id: 1, title: 'Campus Development', desc: 'Building, upgrading, and maintaining classrooms, dormitories, smart facilities, and sports complexes.', icon: '⌂' },
  { id: 2, title: 'Faculty & Research', desc: 'Funding academic research, professional training, and development programs for educators and staff.', icon: '⌘' },
  { id: 3, title: 'Community Programs', desc: 'Supporting outreach initiatives, rural education, inclusive learning, and projects that uplift communities through education.', icon: '▢' },
]

const staticIntro = `An endowment is a long-term gift that helps fund scholarships, programs, and campus improvements at The Mico University College.\n\nBy filling out this form, you're pledging your support to invest in education for future generations. Your name, your family, or your business can be remembered as part of this legacy. Your donation will be securely managed by The Mico Foundation and used exactly as you choose.`

const ENDOWMENT_OPTIONS = [
  'General Endowment Grant',
  'Legacy Endowment Grant',
  'Leadership Legacy Endowment Grant',
  'Corporate Endowment Grant',
]

const GIFT_DESIGNATIONS = ['Science', 'Scholarship', 'Housing', 'Other']

function TypeCard({ type, index }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: index * 0.08 }}
      className="rounded-[14px] border-2 border-[#D6C288] bg-[#FFFDF9] p-6">
      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full border border-[#D6C288] text-[22px] text-[#040617]">{type.icon}</div>
      <h3 className="text-[26px] font-bold leading-[1.15] tracking-[-0.04em] text-[#040617]" style={inter}>{type.title}</h3>
      <p className="mt-3 text-left text-[16px] leading-[1.5] tracking-[0.01em] text-[#6F7181]" style={inter}>{type.desc}</p>
    </motion.div>
  )
}

export default function EndowmentTypes() {
  const [types, setTypes] = useState(staticTypes)
  const [heading, setHeading] = useState('Support the Future with an Endowment')
  const [intro, setIntro] = useState(staticIntro)
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', endowmentType: '', giftDesignation: '', giftDesignationOther: '', recognitionName: '', honorMemoryOf: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [open, setOpen] = useState(false)
  const [navH, setNavH] = useState(0)

  useEffect(() => {
    if (!open) return
    const nav = document.querySelector('nav')
    setNavH(nav ? Math.max(0, Math.round(nav.getBoundingClientRect().bottom)) : 0)
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); root.style.overflow = prev }
  }, [open])

  // "Start this endowment" in an endowment's popup opens this form with that endowment chosen
  useEffect(() => {
    const onStart = (e) => {
      const wanted = (e.detail?.type || '').trim().toLowerCase()
      const match = ENDOWMENT_OPTIONS.find(opt => opt.toLowerCase() === wanted)
      if (match) setForm(f => ({ ...f, endowmentType: match }))
      setOpen(true)
    }
    window.addEventListener('open-endowment-form', onStart)
    return () => window.removeEventListener('open-endowment-form', onStart)
  }, [])

  useEffect(() => {
    async function fetchContent() {
      try {
        const data = await client.fetch(queries.endowment)
        if (data) {
          if (data.typesHeading) setHeading(data.typesHeading)
          if (data.typesIntro) setIntro(data.typesIntro)
          const valid = (data.endowmentTypes || []).filter(t => t?.title?.trim())
          if (valid.length > 0) {
            setTypes(valid.map((t, i) => ({ id: i, title: t.title, desc: t.desc, icon: t.icon || '✦' })))
          }
        }
      } catch (error) {
        console.error('Error fetching endowment types:', error)
      }
    }
    fetchContent()
  }, [])

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const validate = () => {
    const e = {}
    if (!form.firstName.trim()) e.firstName = 'Required'
    if (!form.email.trim()) e.email = 'Required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email'
    if (!form.giftDesignation.trim()) e.giftDesignation = 'Required'
    else if (form.giftDesignation === 'Other' && !form.giftDesignationOther.trim()) e.giftDesignationOther = 'Please specify'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setLoading(true)
    try {
      const payload = {
        ...form,
        giftDesignation: form.giftDesignation === 'Other' ? form.giftDesignationOther.trim() : form.giftDesignation,
      }
      const res = await fetch('/api/endowment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to submit')
      setSubmitted(true)
    } catch (err) {
      setErrors({ submit: err.message })
    } finally {
      setLoading(false)
    }
  }

  const introLines = intro.split('\n\n')

  return (
    <section id="endowment-form" className="bg-[#FFFDF9] px-6 py-24 sm:px-10 lg:px-20">
      <style>{`
        .et-heading { font-size: 30px; white-space: normal; text-wrap: balance; }
        @media (min-width: 640px) { .et-heading { font-size: min(44px, calc((100vw - 88px) / 18.6)); white-space: nowrap; } }
        @media (min-width: 1024px) { .et-heading { font-size: min(44px, calc((100vw - 168px) / 18.6)); } }
      `}</style>
      <div className="mx-auto w-full max-w-[1920px]">
        <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
          className="et-heading mb-16 w-full text-center font-extrabold leading-[1.05] tracking-[-0.05em] text-[#040617]" style={inter}>
          {heading}
        </motion.h2>

        <div>
          <div className="mx-auto flex max-w-[1180px] flex-col gap-12">
            <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.1 }}>
              {introLines.map((line, i) => (
                <p key={i} className={`mx-auto max-w-[1100px] text-justify text-[18px] leading-[1.75] tracking-[0.01em] text-[#6F7181] ${i > 0 ? 'mt-4' : ''}`} style={inter}>{line}</p>
              ))}
            </motion.div>

            <div>
              <p className="mx-auto mb-10 max-w-[1100px] text-center text-[22px] font-extrabold leading-[1.25] tracking-[-0.02em] text-[#040617] sm:text-[30px] lg:text-[36px]" style={inter}>
                Through your generosity, you create a permanent source of support that enables the University College to nurture talent, embrace new opportunities, and respond to emerging needs.
              </p>
              <h3 className="mb-6 text-center text-[22px] font-bold tracking-[-0.03em] text-[#040617]" style={inter}>Your Endowment Funds Go Towards</h3>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {types.map((type, i) => <TypeCard key={type.id} type={type} index={i} />)}
              </div>
              <div className="mt-12 flex justify-center">
                <button type="button" onClick={() => setOpen(true)}
                  className="h-[60px] rounded-[14px] px-10 text-[17px] font-bold text-[#141210]"
                  style={{ ...inter, background: 'linear-gradient(180deg, #FFD54A 0%, #f3af19 100%)', boxShadow: '0 12px 30px rgba(243,175,25,0.32)', cursor: 'pointer' }}>
                  Complete your endowment form
                </button>
              </div>
            </div>
          </div>

          <AnimatePresence>
            {open && (
              <motion.div role="dialog" aria-modal="true" aria-label="Endowment form"
                initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
                transition={{ type: 'spring', stiffness: 260, damping: 32 }}
                style={{ position: 'fixed', left: 0, right: 0, bottom: 0, top: navH, zIndex: 40, background: '#FFFDF9', overflowY: 'auto', padding: '16px 16px 32px' }}>
                <div style={{ position: 'relative', maxWidth: 1040, margin: '0 auto' }}>
                  <button type="button" aria-label="Close endowment form" onClick={() => setOpen(false)}
                    style={{ position: 'absolute', top: 14, right: 14, zIndex: 5, width: 44, height: 44, borderRadius: '50%', border: '1px solid #E5E6EB', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 14px rgba(4,6,23,.12)' }}>
                    <X size={22} color="#040617" />
                  </button>
                  <div className="rounded-[24px] p-8 md:px-12 md:py-8"
                    style={{ background: '#FFFDF9', border: '2px solid #040617', boxShadow: 'inset 0 0 0 5px #FFFDF9, inset 0 0 0 6px #f3af19, var(--shadow-3)' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 18 }}>
              <img src="/images/home/the_mico_foundation.png" alt="The Mico Foundation" style={{ height: 48, width: 'auto' }} />
            </div>
            <span style={{ ...inter, display: 'inline-block', fontSize: 12, fontWeight: 800, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#B8860B', marginBottom: 12 }}>Get Involved</span>
            <h2 className="text-[28px] font-bold leading-[1.2] tracking-[-0.03em]" style={{ ...inter, color: '#040617' }}>Endowment Commitment</h2>
            <p className="mt-4 text-left text-[16px] leading-[1.6] tracking-[0.01em]" style={{ ...inter, color: '#6F7181' }}>
              Thank you for your interest in supporting The Mico University College through your endowment. Please complete this form to indicate your interest. Once your submission is received, a member of our team will contact you about the next steps.
            </p>

            {submitted ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '40px 0', textAlign: 'center' }}>
                <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#f3af19', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17L4 12" stroke="#141210" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <h4 className="text-[22px] font-bold" style={{ ...inter, color: '#040617' }}>Commitment Received!</h4>
                <p className="text-[16px]" style={{ ...inter, color: '#6F7181' }}>We'll be in touch shortly to discuss next steps.</p>
              </motion.div>
            ) : (
              <>
                <p className="mt-5 text-[18px] font-bold" style={{ ...inter, color: '#040617' }}>Complete this form to confirm your commitment.</p>
                <div className="mt-5 grid gap-x-6 gap-y-4 md:grid-cols-2">
                  <div className="grid grid-cols-2 gap-6 md:col-span-2">
                    <div>
                      <label htmlFor="end-first-name" className="mb-2 block text-[16px]" style={{ ...inter, color: '#040617' }}>First Name <span style={{ color: '#B8860B' }}>*</span></label>
                      <input id="end-first-name" type="text" autoComplete="given-name" aria-required="true" aria-invalid={!!errors.firstName} placeholder="First name" value={form.firstName} onChange={update('firstName')}
                        className="h-[52px] w-full rounded-[8px] border px-4 text-[16px] outline-none placeholder:text-[#9CA3AF] focus:border-[#f3af19] focus:shadow-[0_0_0_3px_rgba(243,175,25,0.15)]"
                        style={{ ...inter, background: '#FFFDF9', color: '#040617', borderColor: errors.firstName ? '#EF4444' : 'rgba(4,6,23,0.18)' }} />
                      {errors.firstName && <span style={{ ...inter, fontSize: 13, color: '#EF4444' }}>{errors.firstName}</span>}
                    </div>
                    <div>
                      <label htmlFor="end-last-name" className="mb-2 block text-[16px]" style={{ ...inter, color: '#040617' }}>Last Name</label>
                      <input id="end-last-name" type="text" autoComplete="family-name" placeholder="Last name" value={form.lastName} onChange={update('lastName')}
                        className="h-[52px] w-full rounded-[8px] border px-4 text-[16px] outline-none placeholder:text-[#9CA3AF] focus:border-[#f3af19] focus:shadow-[0_0_0_3px_rgba(243,175,25,0.15)]"
                        style={{ ...inter, background: '#FFFDF9', color: '#040617', borderColor: 'rgba(4,6,23,0.18)' }} />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="end-email" className="mb-2 block text-[16px]" style={{ ...inter, color: '#040617' }}>Email <span style={{ color: '#B8860B' }}>*</span></label>
                    <input id="end-email" type="email" autoComplete="email" aria-required="true" aria-invalid={!!errors.email} placeholder="youremail@mail.com" value={form.email} onChange={update('email')}
                      className="h-[52px] w-full rounded-[8px] border px-4 text-[16px] outline-none placeholder:text-[#9CA3AF] focus:border-[#f3af19] focus:shadow-[0_0_0_3px_rgba(243,175,25,0.15)]"
                      style={{ ...inter, background: '#FFFDF9', color: '#040617', borderColor: errors.email ? '#EF4444' : 'rgba(4,6,23,0.18)' }} />
                    {errors.email && <span style={{ ...inter, fontSize: 13, color: '#EF4444' }}>{errors.email}</span>}
                  </div>
                  <div>
                    <label htmlFor="end-type" className="mb-2 block text-[16px]" style={{ ...inter, color: '#040617' }}>Endowment Type</label>
                    <select id="end-type" value={form.endowmentType} onChange={update('endowmentType')}
                      className="h-[52px] w-full rounded-[8px] border px-4 text-[16px] outline-none focus:border-[#f3af19] focus:shadow-[0_0_0_3px_rgba(243,175,25,0.15)]"
                      style={{ ...inter, background: '#FFFDF9', color: form.endowmentType ? '#040617' : '#9CA3AF', borderColor: 'rgba(4,6,23,0.18)' }}>
                      <option value="" disabled>Select an endowment type…</option>
                      {ENDOWMENT_OPTIONS.map(opt => <option key={opt} value={opt} style={{ color: '#040617' }}>{opt}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="end-designation" className="mb-2 block text-[16px]" style={{ ...inter, color: '#040617' }}>Gift Designation <span style={{ color: '#B8860B' }}>*</span></label>
                    <select id="end-designation" aria-required="true" aria-invalid={!!errors.giftDesignation} value={form.giftDesignation} onChange={update('giftDesignation')}
                      className="h-[52px] w-full rounded-[8px] border px-4 text-[16px] outline-none focus:border-[#f3af19] focus:shadow-[0_0_0_3px_rgba(243,175,25,0.15)]"
                      style={{ ...inter, background: '#FFFDF9', color: form.giftDesignation ? '#040617' : '#9CA3AF', borderColor: errors.giftDesignation ? '#EF4444' : 'rgba(4,6,23,0.18)' }}>
                      <option value="" disabled>Where should this gift be directed?</option>
                      {GIFT_DESIGNATIONS.map(opt => <option key={opt} value={opt} style={{ color: '#040617' }}>{opt}</option>)}
                    </select>
                    {form.giftDesignation === 'Other' && (
                      <input type="text" aria-label="Other gift designation" placeholder="Please specify…" value={form.giftDesignationOther} onChange={update('giftDesignationOther')}
                        className="mt-3 h-[52px] w-full rounded-[8px] border px-4 text-[16px] outline-none placeholder:text-[#9CA3AF] focus:border-[#f3af19] focus:shadow-[0_0_0_3px_rgba(243,175,25,0.15)]"
                        style={{ ...inter, background: '#FFFDF9', color: '#040617', borderColor: errors.giftDesignationOther ? '#EF4444' : 'rgba(4,6,23,0.18)' }} />
                    )}
                    {(errors.giftDesignation || errors.giftDesignationOther) && <span style={{ ...inter, fontSize: 13, color: '#EF4444' }}>{errors.giftDesignation || errors.giftDesignationOther}</span>}
                  </div>
                  <div>
                    <label htmlFor="end-recognition" className="mb-2 block text-[16px]" style={{ ...inter, color: '#040617' }}>Recognition Name <span style={{ color: '#9CA3AF' }}>(optional)</span></label>
                    <input id="end-recognition" type="text" placeholder="Family or business name for public recognition" value={form.recognitionName} onChange={update('recognitionName')}
                      className="h-[52px] w-full rounded-[8px] border px-4 text-[16px] outline-none placeholder:text-[#9CA3AF] focus:border-[#f3af19] focus:shadow-[0_0_0_3px_rgba(243,175,25,0.15)]"
                      style={{ ...inter, background: '#FFFDF9', color: '#040617', borderColor: 'rgba(4,6,23,0.18)' }} />
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="end-honor" className="mb-2 block text-[16px]" style={{ ...inter, color: '#040617' }}>In Honor / Memory Of <span style={{ color: '#9CA3AF' }}>(optional)</span></label>
                    <input id="end-honor" type="text" placeholder="Name of person to honor or memorialize" value={form.honorMemoryOf} onChange={update('honorMemoryOf')}
                      className="h-[52px] w-full rounded-[8px] border px-4 text-[16px] outline-none placeholder:text-[#9CA3AF] focus:border-[#f3af19] focus:shadow-[0_0_0_3px_rgba(243,175,25,0.15)]"
                      style={{ ...inter, background: '#FFFDF9', color: '#040617', borderColor: 'rgba(4,6,23,0.18)' }} />
                  </div>
                  {errors.submit && <p className="md:col-span-2" style={{ ...inter, fontSize: 14, color: '#EF4444' }}>{errors.submit}</p>}
                  <button type="button" onClick={handleSubmit} disabled={loading}
                    className="mt-1 h-[56px] w-full rounded-[14px] md:col-span-2 md:mx-auto md:max-w-[420px] text-[16px] font-bold text-[#141210]"
                    style={{ ...inter, background: loading ? '#E8D9A8' : 'linear-gradient(180deg, #FFD54A 0%, #f3af19 100%)', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, boxShadow: '0 12px 30px rgba(243,175,25,0.32)' }}>
                    {loading ? 'Submitting...' : 'Make Endowment'}
                  </button>
                  <a href="/endowments/fund-management"
                    className="mt-1 block text-center text-[15px] md:col-span-2 underline underline-offset-4"
                    style={{ ...inter, color: '#6F7181' }}>
                    How your fund is managed
                  </a>
                </div>
              </>
            )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}