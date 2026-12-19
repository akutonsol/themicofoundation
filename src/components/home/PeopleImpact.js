'use client'
import { useState, useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { client, urlFor, queries } from '@/sanity/lib/sanity'
import SliderTimeline, { useSliderTimer, useSwipe } from '@/components/shared/SliderTimeline'

// Static assets
const imgPersonPhoto = "/images/home/woman.png"
const imgSparkle     = "/images/home-static/sparkle-impact.png"
const imgLine        = "/images/home-static/impact-line.png"

// Fallback static quotes (used if CMS is empty)
const staticQuotes = [
  {
    id: 0,
    name: 'Carla Morgan',
    role: 'Donor',
    photo: imgPersonPhoto,
    mobilePhoto: imgPersonPhoto,
    quote: "When I gave to the Smart Classroom campaign, I didn't expect to feel so connected. Knowing my donation helps students learn in better conditions makes it all worth it. I'm proud to be part of something that matters.",
  },
  {
    id: 1,
    name: 'James Patterson',
    role: 'Endowment Supporter',
    photo: imgPersonPhoto,
    mobilePhoto: imgPersonPhoto,
    quote: "Supporting the Mico Foundation has been one of the most rewarding decisions I've made. Seeing the direct impact on students and their futures motivates me to continue giving year after year.",
  },
  {
    id: 2,
    name: 'Sandra Williams',
    role: 'Community Partner',
    photo: imgPersonPhoto,
    mobilePhoto: imgPersonPhoto,
    quote: "The Mico Foundation truly embodies the spirit of community. Their transparency and dedication to education reform inspired me to get involved. Together we are building a brighter Jamaica.",
  },
  {
    id: 3,
    name: 'Michael Brown',
    role: 'Alumni Donor',
    photo: imgPersonPhoto,
    mobilePhoto: imgPersonPhoto,
    quote: "As a Mico alumnus, giving back to the institution that shaped me is deeply personal. The foundation ensures that future generations receive the same quality education that changed my life.",
  },
]

const inter = { fontFamily: "'Manrope', sans-serif" }

// Time each quote stays up while playing: long enough to read it
const quoteDuration = (q) => Math.round(6000 + (q?.length || 0) * 35)

export default function PeopleImpact() {
  const [quotes, setQuotes] = useState(staticQuotes)
  const [loading, setLoading] = useState(true)
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(1)

  useEffect(() => {
    async function fetchQuotes() {
      try {
        const cmsQuotes = await client.fetch(queries.peopleImpact, {}, { cache: 'no-store' })

        // Use CMS data if available, otherwise use static
        if (cmsQuotes && cmsQuotes.length > 0) {
          // Show the FULL cut-out image (no crop) so its transparent areas let
          // the yellow oval show through — this reproduces the reference layout.
          // Use transparent-background PNG cut-outs for best results.
          const sized = src => src ? urlFor(src).width(760).auto('format').url() : imgPersonPhoto
          setQuotes(cmsQuotes.map((q, index) => ({
            id: index,
            name: q.name,
            role: q.role,
            quote: q.quote,
            photo: sized(q.photo),
            mobilePhoto: sized(q.mobilePhoto || q.photo)
          })))
          console.log('✅ Loaded', cmsQuotes.length, 'quotes from CMS')
        } else {
          console.log('ℹ️ Using static quotes (CMS empty)')
        }
      } catch (error) {
        console.error('Error fetching quotes, using static data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchQuotes()
  }, [])

  const reduce = useReducedMotion()
  const count  = quotes.length
  const goTo = (index, dir) => { if (index === current) return; setDirection(dir ?? (index > current ? 1 : -1)); setCurrent(index) }
  const prev = () => goTo((current - 1 + count) % count, -1)
  const next = () => goTo((current + 1) % count, 1)
  const { attach, regionHandlers, ...timer } = useSliderTimer({ count, reduce })
  const swipe = useSwipe(prev, next)
  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft')  { e.preventDefault(); prev() }
    if (e.key === 'ArrowRight') { e.preventDefault(); next() }
  }
  const timelineItems = quotes.map(q => ({ key: q.id, title: q.name, subtitle: q.role, duration: quoteDuration(q.quote) }))

  const person = quotes[current]

  if (loading) {
    return (
      <section style={{ backgroundColor: '#FFFDF9', padding: '104px 0', minHeight: '600px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ ...inter, color: '#040617', fontSize: '24px' }}>Loading testimonials...</p>
      </section>
    )
  }

  return (
    <section style={{ backgroundColor: '#FFFDF9', overflow: 'hidden', position: 'relative' }}>
      <div ref={attach} role="region" aria-roledescription="carousel" aria-label="Quotes from the people behind the impact" onKeyDown={onKeyDown} {...regionHandlers}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;600&display=swap');

        .impact-desktop { display: grid; grid-template-columns: 780px 1fr; gap: clamp(24px, 8vw, 165px); align-items: center; padding: 16px clamp(24px, 8vw, 165px) 80px; }
        .impact-mobile  { display: none; }
        .impact-timeline { width: 100%; max-width: 720px; margin-top: 12px; }
        .impact-timeline-m { width: 100%; }

        @media (max-width: 1200px) {
          .impact-desktop { grid-template-columns: 1fr; gap: 60px; }
        }
        @media (max-width: 768px) {
          .impact-desktop { display: none !important; }
          .impact-mobile  { display: flex !important; }
        }
      `}</style>

      {/* DESKTOP */}
      <div className="impact-desktop">
        <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
          <motion.h2
            initial={{ opacity:0, y:20 }}
            whileInView={{ opacity:1, y:0 }}
            viewport={{ once:true }}
            transition={{ duration:0.6 }}
            style={{ ...inter, fontSize:'clamp(30px, 3vw, 44px)', fontWeight:700, color:'#040617', letterSpacing:'-0.6px', lineHeight:1.12, margin:0 }}>
            The People Behind the Impact
          </motion.h2>

          <AnimatePresence mode="wait">
            <motion.div
              key={person.id}
              initial={{ opacity:0, x: direction > 0 ? 30 : -30 }}
              animate={{ opacity:1, x:0 }}
              exit={{ opacity:0, x: direction > 0 ? -30 : 30 }}
              transition={{ duration:0.4 }}
              style={{ display:'flex', flexDirection:'column', gap:0 }} aria-live={timer.running ? 'off' : 'polite'}>
              <p style={{ ...inter, fontSize:'24px', fontWeight:600, color:'#6F7181', letterSpacing:'-0.2px', lineHeight:'36px', margin:0 }}>{person.quote}</p>
            </motion.div>
          </AnimatePresence>

          <SliderTimeline className="impact-timeline" items={timelineItems} current={current} onSelect={goTo} onNext={next} timer={timer} reduce={reduce} noun="quote" />
        </div>

        {/* Yellow oval */}
        <div style={{ position:'relative', width:'510px', height:'896px', flexShrink:0 }}>
          <img src={imgSparkle} alt="" style={{ position:'absolute', left:'192px', top:0, width:'523px', pointerEvents:'none', opacity:0.4, zIndex:0 }} />
          <div style={{ position:'absolute', left:0, top:'69px', width:'510px', height:'827px', borderRadius:'999px', background:'linear-gradient(180deg, #F9AF03 0%, #F3AF19 79.81%, #FFE138 93.75%)', overflow:'hidden', zIndex:1 }}>
            <AnimatePresence mode="wait">
              <motion.img 
                key={person.id} 
                src={person.photo} 
                alt={person.name}
                initial={{ opacity:0, scale:1.05 }} 
                animate={{ opacity:1, scale:1 }} 
                exit={{ opacity:0, scale:0.97 }}
                transition={{ duration:0.5 }}
                style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'contain', objectPosition:'center bottom' }}
              />
            </AnimatePresence>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={`name-${person.id}`}
              initial={{ opacity:0, y:10 }} 
              animate={{ opacity:1, y:0 }} 
              exit={{ opacity:0, y:-10 }}
              transition={{ duration:0.4 }}
              style={{ position:'absolute', left:'-89px', bottom:'100px', backgroundColor:'#FFFDF9', border:'1px solid rgba(4,6,23,0.07)', borderRadius:'12px', padding:'12px 32px', display:'flex', flexDirection:'column', alignItems:'center', gap:'8px', zIndex:3, boxShadow:'var(--shadow-2)' }}>
              <p style={{ ...inter, fontSize:'22px', fontWeight:600, color:'#040617', letterSpacing:'-0.2px', lineHeight:'30px', margin:0, textTransform:'capitalize', whiteSpace:'nowrap' }}>{person.name}</p>
              <img src={imgLine} alt="" style={{ width:'100%', height:'2px', objectFit:'cover' }} />
              <p style={{ ...inter, fontSize:'17px', color:'#6F7181', letterSpacing:'0.2px', lineHeight:'26px', margin:0, textAlign:'center', whiteSpace:'nowrap' }}>{person.role}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* MOBILE */}
      <div className="impact-mobile" style={{ flexDirection:'column', gap:'48px', alignItems:'center', padding:'16px 24px 60px', position:'relative', zIndex:1 }}>
        <h2 style={{ ...inter, fontSize:'30px', fontWeight:600, color:'#040617', letterSpacing:'-0.5px', lineHeight:'38px', margin:0, textAlign:'center', width:'100%' }}>
          The People Behind the Impact
        </h2>

        {/* Yellow oval */}
        <div style={{ position:'relative', width:'342px', height:'547px', flexShrink:0 }} {...swipe}>
          <img src={imgSparkle} alt="" style={{ position:'absolute', left:'80px', top:'-184px', width:'336px', height:'336px', pointerEvents:'none', opacity:0.3, zIndex:0 }} />
          <div style={{ position:'absolute', inset:0, borderRadius:'999px', background:'linear-gradient(180deg, #F9AF03 0%, #F3AF19 79.81%, #FFE138 93.75%)', overflow:'hidden', zIndex:1 }}>
            <AnimatePresence mode="wait">
              <motion.img 
                key={`mob-photo-${person.id}`}
                src={person.mobilePhoto} 
                alt={person.name}
                initial={{ opacity:0, scale:1.05 }} 
                animate={{ opacity:1, scale:1 }} 
                exit={{ opacity:0, scale:0.97 }}
                transition={{ duration:0.5 }}
                style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'contain', objectPosition:'center bottom' }}
              />
            </AnimatePresence>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={`mob-name-${person.id}`}
              initial={{ opacity:0, y:10 }} 
              animate={{ opacity:1, y:0 }} 
              exit={{ opacity:0, y:-10 }}
              transition={{ duration:0.4 }}
              style={{ position:'absolute', bottom:'60px', left:'50%', transform:'translateX(-50%)', backgroundColor:'#FFFDF9', border:'1px solid rgba(4,6,23,0.07)', borderRadius:'12px', padding:'8px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:'8px', zIndex:3, whiteSpace:'nowrap', boxShadow:'var(--shadow-2)' }}>
              <p style={{ ...inter, fontSize:'22px', fontWeight:600, color:'#040617', letterSpacing:'-0.2px', lineHeight:'30px', margin:0, textTransform:'capitalize' }}>
                {person.name}
              </p>
              <img src={imgLine} alt="" style={{ width:'100%', height:'2px', objectFit:'cover' }} />
              <p style={{ ...inter, fontSize:'16px', color:'#6F7181', letterSpacing:'0.2px', lineHeight:'25px', margin:0, textAlign:'center' }}>
                {person.role}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Quote */}
        <AnimatePresence mode="wait">
          <motion.div 
            key={`mob-quote-${person.id}`}
            initial={{ opacity:0, x: direction > 0 ? 30 : -30 }}
            animate={{ opacity:1, x:0 }}
            exit={{ opacity:0, x: direction > 0 ? -30 : 30 }}
            transition={{ duration:0.4 }}
            style={{ textAlign:'center', width:'100%' }}>
            <p style={{ ...inter, fontSize:'20px', fontWeight:600, color:'#6F7181', letterSpacing:'-0.1px', lineHeight:'31px', margin:0 }}>
              {person.quote}
            </p>
          </motion.div>
        </AnimatePresence>

        <SliderTimeline className="impact-timeline-m" items={timelineItems} current={current} onSelect={goTo} onNext={next} timer={timer} reduce={reduce} noun="quote" />
      </div>
      </div>
    </section>
  )
}