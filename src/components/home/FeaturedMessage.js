'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { client, urlFor, queries } from '@/sanity/lib/sanity'

const inter = { fontFamily: "'Manrope', sans-serif" }

function ArrowIcon({ size = 18, color = "#040617" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink:0 }}>
      <path d="M5 12H19M19 12L13 6M19 12L13 18"
        stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function FeaturedMessage() {
  const [featured, setFeatured] = useState(null)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    async function fetchFeatured() {
      try {
        const data = await client.fetch(`
          *[_type == "teamMessage" && approved == true && archived != true] | order(order asc) [0] {
            _id, name, role, quote, fullMessage, slug,
            "photo": photo.asset->url
          }
        `)
        setFeatured(data)
      } catch (err) {
        console.error('Error fetching featured message:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchFeatured()
  }, [])

  if (loading) return (
    <section style={{ backgroundColor:'#FFFDF9', padding:'104px 0', minHeight:'400px', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <p style={{ ...inter, color:'#6F7181', fontSize:'20px' }}>Loading...</p>
    </section>
  )

  if (!featured) return null

  const slug    = featured.slug?.current || featured.slug || ''
  const href    = slug ? `/messagesdetail/${slug}` : '/messages'
  const excerpt = featured.quote || ''

  return (
    <section style={{ backgroundColor:'#FFFDF9', position:'relative', overflow:'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&display=swap');

        /* Subtle grid background */
        .fm-section::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(4,6,23,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(4,6,23,0.04) 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
          z-index: 0;
        }

        .fm-desktop { display: flex; padding: 100px clamp(24px, 8vw, 165px); }
        .fm-mobile  { display: none; }

        /* Creative colour splash behind the message text */
        .fm-splash { position: absolute; inset: -80px -70px; z-index: -1; pointer-events: none; }
        .fm-splash span { position: absolute; display: block; border-radius: 50%; filter: blur(40px); }
        .fm-splash-a { top: -4%;  left: -12%;  width: 480px; height: 480px; background: radial-gradient(circle at 35% 35%, rgba(243,175,25,0.72), rgba(243,175,25,0) 68%); }
        .fm-splash-b { bottom: -6%; right: -10%; width: 420px; height: 420px; background: radial-gradient(circle, rgba(26,140,74,0.40), rgba(26,140,74,0) 68%); }
        .fm-splash-c { top: 34%; right: 14%; width: 340px; height: 340px; background: radial-gradient(circle, rgba(243,175,25,0.52), rgba(243,175,25,0) 70%); }

        @media (max-width: 1024px) {
          .fm-desktop { padding: 80px 48px; }
        }
        @media (max-width: 768px) {
          .fm-desktop { display: none !important; }
          .fm-mobile  { display: flex !important; }
        }

        .fm-read-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #F3AF19;
          color: #040617;
          font-size: 14px;
          font-weight: 700;
          padding: 15px 30px;
          border-radius: 14px;
          text-decoration: none;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          transition: transform 0.2s, background 0.2s;
          font-family: 'Manrope', sans-serif;
        }
        .fm-read-btn:hover { transform: scale(1.02); background: #e6c200; }

        .fm-all-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: transparent;
          color: #040617;
          font-size: 14px;
          font-weight: 600;
          padding: 15px 28px;
          border-radius: 14px;
          text-decoration: none;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          border: 1px solid #E5E6EB;
          transition: border-color 0.2s, background 0.2s;
          font-family: 'Manrope', sans-serif;
        }
        .fm-all-btn:hover { border-color: #040617; background: rgba(4,6,23,0.04); }

        .fm-img-wrap {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 24px;
          overflow: hidden;
        }
        .fm-img-wrap img {
          width: 100%; height: 100%;
          object-fit: cover; object-position: top;
          transition: transform 0.6s ease;
        }
        .fm-img-wrap:hover img { transform: scale(1.03); }
      `}</style>

      {/* -- DESKTOP ----------------------------------------------- */}
      <div className="fm-section fm-desktop"
        style={{ alignItems:'stretch', gap:'80px', maxWidth:'1760px', margin:'0 auto', position:'relative', zIndex:1 }}>

        {/* LEFT: Photo column */}
        <motion.div
          initial={{ opacity:0, x:-30 }} whileInView={{ opacity:1, x:0 }}
          viewport={{ once:true }} transition={{ duration:0.7 }}
          style={{ flex:'0 0 420px', display:'flex', flexDirection:'column', gap:'24px' }}
        >
          {/* Image */}
          <div style={{ flex:1, minHeight:'520px' }}>
            <div className="fm-img-wrap" style={{ height:'100%' }}>
              {featured.photo ? (
                <img src={featured.photo} alt={featured.name} />
              ) : (
                <div style={{ width:'100%', height:'100%', background:'rgba(255,255,255,0.05)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <span style={{ ...inter, fontSize:'80px', fontWeight:800, color:'rgba(255,255,255,0.1)' }}>
                    {featured.name?.charAt(0)}
                  </span>
                </div>
              )}
              {/* Bottom gradient */}
              <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(4,6,23,0.85) 0%, rgba(4,6,23,0) 55%)', borderRadius:'24px' }} />

              {/* Name overlay */}
              <div style={{ position:'absolute', bottom:'28px', left:'28px', right:'28px' }}>
                <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'8px' }}>
                  <div style={{ width:'24px', height:'2px', backgroundColor:'#F3AF19' }} />
                  <p style={{ ...inter, fontSize:'11px', fontWeight:700, color:'#F3AF19', letterSpacing:'0.18em', margin:0, textTransform:'uppercase' }}>
                    {featured.role}
                  </p>
                </div>
                <h3 style={{ ...inter, fontSize:'34px', fontWeight:700, color:'#FFFFFF', letterSpacing:'-0.5px', lineHeight:'1.1', margin:0, textTransform:'capitalize' }}>
                  {featured.name}
                </h3>
              </div>
            </div>
          </div>

          {/* Eyebrow label below image */}
          <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
            <div style={{ width:'32px', height:'1px', backgroundColor:'rgba(243,175,25,0.6)' }} />
            <span style={{ ...inter, fontSize:'11px', fontWeight:600, color:'#9CA3AF', letterSpacing:'0.18em', textTransform:'uppercase' }}>
              Featured Leadership
            </span>
          </div>
        </motion.div>

        {/* RIGHT: Content */}
        <motion.div
          initial={{ opacity:0, x:30 }} whileInView={{ opacity:1, x:0 }}
          viewport={{ once:true }} transition={{ duration:0.7, delay:0.12 }}
          style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'center', gap:'0', position:'relative', isolation:'isolate' }}
        >
          {/* Creative background splash */}
          <div className="fm-splash" aria-hidden>
            <span className="fm-splash-a" />
            <span className="fm-splash-b" />
            <span className="fm-splash-c" />
          </div>

          {/* Badge */}
          <div style={{ marginBottom:'28px' }}>
            <span style={{ ...inter, fontSize:'11px', fontWeight:700, color:'#040617', backgroundColor:'rgba(243,175,25,0.1)', border:'1px solid rgba(243,175,25,0.25)', padding:'6px 16px', borderRadius:'100px', letterSpacing:'0.14em', textTransform:'uppercase' }}>
              Message from Chairman of the Board
            </span>
          </div>

          {/* Heading */}
          <h2 style={{ ...inter, fontSize:'clamp(30px, 3vw, 44px)', fontWeight:700, color:'#040617', letterSpacing:'-1px', lineHeight:'0.95', margin:'0 0 40px' }}>
            Message from<br />
            <span style={{ color:'#F3AF19' }}>the Foundation</span>
          </h2>

          {/* Large quote */}
          <div style={{ position:'relative', marginBottom:'36px' }}>
            {/* Giant quote mark */}
            <div style={{ fontSize:'120px', lineHeight:1, color:'#F3AF19', opacity:0.12, fontFamily:"'Manrope', sans-serif", position:'absolute', top:'-20px', left:'-10px', pointerEvents:'none', userSelect:'none' }}>
              "
            </div>
            <blockquote style={{ ...inter, fontSize:'26px', fontWeight:400, color:'#040617', lineHeight:'1.8', margin:0, paddingLeft:'20px', borderLeft:'3px solid #F3AF19', fontStyle:'italic' }}>
              {excerpt}
            </blockquote>
          </div>

          {/* Divider */}
          <div style={{ height:'1px', backgroundColor:'#E5E6EB', marginBottom:'36px' }} />

          {/* CTAs */}
          <div style={{ display:'flex', alignItems:'center', gap:'14px', marginBottom:'44px', flexWrap:'wrap' }}>
            <a href={href} className="fm-read-btn">
              Read Full Message
              <ArrowIcon size={16} color="#040617" />
            </a>
            <a href="/messages" className="fm-all-btn">
              View All Messages
            </a>
          </div>

          {/* Divider */}
          <div style={{ height:'1px', backgroundColor:'#E5E6EB', marginBottom:'32px' }} />

          {/* Author signature */}
          <div style={{ display:'flex', alignItems:'center', gap:'16px' }}>
            <div style={{ width:'52px', height:'52px', borderRadius:'50%', overflow:'hidden', border:'2px solid #F3AF19', flexShrink:0 }}>
              {featured.photo ? (
                <img src={featured.photo} alt={featured.name} style={{ width:'100%', height:'100%', objectFit:'cover', objectPosition:'top' }} />
              ) : (
                <div style={{ width:'100%', height:'100%', backgroundColor:'rgba(255,255,255,0.05)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <span style={{ ...inter, fontSize:'20px', fontWeight:700, color:'white' }}>{featured.name?.charAt(0)}</span>
                </div>
              )}
            </div>
            <div>
              <p style={{ ...inter, fontSize:'15px', fontWeight:700, color:'#040617', margin:'0 0 2px', letterSpacing:'-0.2px', textTransform:'uppercase' }}>
                {featured.name}
              </p>
              <p style={{ ...inter, fontSize:'13px', color:'#6F7181', margin:0, letterSpacing:'0.05em' }}>
                {featured.role}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* -- MOBILE ------------------------------------------------ */}
      <div className="fm-section fm-mobile"
        style={{ flexDirection:'column', gap:'32px', padding:'64px 24px', position:'relative', zIndex:1 }}>

        {/* Badge + heading */}
        <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:0.6 }}
          style={{ textAlign:'center' }}>
          <span style={{ ...inter, fontSize:'11px', fontWeight:700, color:'#040617', backgroundColor:'rgba(243,175,25,0.1)', border:'1px solid rgba(243,175,25,0.25)', padding:'6px 14px', borderRadius:'100px', letterSpacing:'0.12em', textTransform:'uppercase', display:'inline-block', marginBottom:'20px' }}>
            Message from Chairman of the Board
          </span>
          <h2 style={{ ...inter, fontSize:'30px', fontWeight:700, color:'#040617', letterSpacing:'-1.5px', lineHeight:'0.95', margin:0 }}>
            Message from<br />
            <span style={{ color:'#F3AF19' }}>the Foundation</span>
          </h2>
        </motion.div>

        {/* Photo */}
        <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:0.6, delay:0.1 }}
          style={{ width:'100%', height:'380px', borderRadius:'24px', overflow:'hidden', position:'relative' }}>
          {featured.photo ? (
            <img src={featured.photo} alt={featured.name} style={{ width:'100%', height:'100%', objectFit:'cover', objectPosition:'top' }} />
          ) : (
            <div style={{ width:'100%', height:'100%', background:'rgba(255,255,255,0.05)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <span style={{ ...inter, fontSize:'64px', fontWeight:800, color:'rgba(255,255,255,0.1)' }}>{featured.name?.charAt(0)}</span>
            </div>
          )}
          <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(4,6,23,0.85) 0%, rgba(4,6,23,0) 50%)' }} />
          <div style={{ position:'absolute', bottom:'20px', left:'20px', right:'20px' }}>
            <div style={{ display:'flex', alignItems:'center', gap:'8px', marginBottom:'6px' }}>
              <div style={{ width:'18px', height:'2px', backgroundColor:'#F3AF19' }} />
              <p style={{ ...inter, fontSize:'11px', fontWeight:700, color:'#F3AF19', letterSpacing:'0.16em', margin:0, textTransform:'uppercase' }}>{featured.role}</p>
            </div>
            <h3 style={{ ...inter, fontSize:'28px', fontWeight:700, color:'#FFFFFF', letterSpacing:'-0.4px', margin:0, textTransform:'capitalize' }}>{featured.name}</h3>
          </div>
        </motion.div>

        {/* Quote */}
        <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:0.6, delay:0.2 }}>
          <blockquote style={{ ...inter, fontSize:'22px', color:'#040617', lineHeight:'1.8', margin:0, paddingLeft:'20px', borderLeft:'3px solid #F3AF19', fontStyle:'italic' }}>
            {excerpt}
          </blockquote>
        </motion.div>

        {/* Divider */}
        <div style={{ height:'1px', backgroundColor:'#E5E6EB' }} />

        {/* CTAs */}
        <div style={{ display:'flex', flexDirection:'column', gap:'10px', width:'100%' }}>
          <a href={href} className="fm-read-btn" style={{ justifyContent:'center' }}>
            Read Full Message
            <ArrowIcon size={16} color="#040617" />
          </a>
          <a href="/messages" className="fm-all-btn" style={{ justifyContent:'center' }}>
            View All Messages
          </a>
        </div>
      </div>
    </section>
  )
}