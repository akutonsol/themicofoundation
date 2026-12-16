'use client'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { client, urlFor, queries } from '@/sanity/lib/sanity'

const imgBgPattern = "/images/home-static/com-sparkle.png"
const inter = { fontFamily: "'Manrope', sans-serif" }

function ArrowIcon({ size = 24, color = "#040617" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
      <path d="M5 12H19M19 12L13 6M19 12L13 18"
        stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function CommunityImpact() {
  const [communityData, setCommunityData] = useState(null)
  const [loading,       setLoading]       = useState(true)

  useEffect(() => {
    async function fetchCommunityImpact() {
      try {
        const data = await client.fetch(queries.communityImpact)
        setCommunityData(data)
      } catch (error) {
        console.error('Error fetching community impact:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchCommunityImpact()
  }, [])

  if (loading) return (
    <section style={{ backgroundColor:'#FFFDF9', padding:'80px 0', minHeight:'760px', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <p style={{ ...inter, color:'#040617', fontSize:'24px' }}>Loading...</p>
    </section>
  )

  if (!communityData) return (
    <section style={{ backgroundColor:'#FFFDF9', padding:'80px 0', minHeight:'760px', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <p style={{ ...inter, color:'#040617', fontSize:'24px' }}>Community Impact data not available</p>
    </section>
  )

  const photoLeftTop     = urlFor(communityData.photoLeftTop).width(750).url()
  const photoLeftBottom  = urlFor(communityData.photoLeftBottom).width(750).url()
  const photoRightTop    = urlFor(communityData.photoRightTop).width(750).url()
  const photoRightBottom = urlFor(communityData.photoRightBottom).width(750).url()

  return (
    <section style={{ backgroundColor:'#FFFDF9', position:'relative', overflow:'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;600&display=swap');
        .comm-desktop { display: flex; padding: 80px 0; min-height: 760px; }
        .comm-mobile  { display: none; }
        .comm-photo   { display: flex; }
        @media (max-width: 768px) {
          .comm-desktop { display: none !important; }
          .comm-mobile  { display: flex !important; }
        }
      `}</style>

      <div style={{ position:'absolute', inset:0, zIndex:0, pointerEvents:'none', backgroundImage:`url('${imgBgPattern}')`, backgroundSize:'679px 96px', backgroundRepeat:'repeat', opacity:0.12, mixBlendMode:'multiply' }} />

      {/* DESKTOP */}
      <div className="comm-desktop" style={{ alignItems:'center', justifyContent:'space-between', maxWidth:'1760px', margin:'0 auto', padding:'80px 80px', gap:'40px', position:'relative', zIndex:1 }}>

        <motion.div className="comm-photo"
          initial={{ opacity:0, x:-30 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }} transition={{ duration:0.7 }}
          style={{ flexDirection:'column', gap:'24px', flexShrink:0 }}>
          <div style={{ width:'min(375px, 22vw)', aspectRatio:'375 / 309', borderRadius:'20px', overflow:'hidden' }}>
            <img src={photoLeftTop} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          </div>
          <div style={{ width:'min(375px, 22vw)', aspectRatio:'375 / 309', borderRadius:'20px', overflow:'hidden' }}>
            <img src={photoLeftBottom} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity:0, y:30 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:0.7 }}
          style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:'48px', maxWidth:'1050px' }}>
          <p style={{ ...inter, fontSize:'24px', fontWeight:600, color:'#040617', letterSpacing:'-0.2px', lineHeight:'34px', textAlign:'center', margin:0 }}>
            {communityData.headline}
          </p>
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'24px', width:'300px' }}>
            <a href={communityData.buttonLink}
              style={{ ...inter, display:'flex', alignItems:'center', justifyContent:'center', gap:'12px', backgroundColor:'#FFD900', color:'#040617', fontSize:'16px', fontWeight:600, padding:'16px 24px', borderRadius:'18px', textDecoration:'none', width:'100%' }}>
              {communityData.buttonText}
              <ArrowIcon size={20} color="#040617" />
            </a>
          </div>
        </motion.div>

        <motion.div className="comm-photo"
          initial={{ opacity:0, x:30 }} whileInView={{ opacity:1, x:0 }} viewport={{ once:true }} transition={{ duration:0.7 }}
          style={{ flexDirection:'column', gap:'24px', flexShrink:0 }}>
          <div style={{ width:'min(375px, 22vw)', aspectRatio:'375 / 309', borderRadius:'20px', overflow:'hidden' }}>
            <img src={photoRightTop} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          </div>
          <div style={{ width:'min(375px, 22vw)', aspectRatio:'375 / 309', borderRadius:'20px', overflow:'hidden' }}>
            <img src={photoRightBottom} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          </div>
        </motion.div>
      </div>

      {/* MOBILE */}
      <div className="comm-mobile" style={{ flexDirection:'column', gap:'36px', alignItems:'center', padding:'60px 24px', position:'relative', zIndex:1 }}>
        <motion.p
          initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:0.6 }}
          style={{ ...inter, fontSize:'26px', fontWeight:600, color:'#040617', letterSpacing:'-0.26px', lineHeight:'36px', textAlign:'center', margin:0, textTransform:'capitalize', width:'100%' }}>
          {communityData.headline}
        </motion.p>

        <motion.div
          initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ duration:0.6, delay:0.2 }}
          style={{ display:'flex', flexDirection:'column', gap:'24px', alignItems:'center', width:'100%' }}>
          <a href={communityData.buttonLink}
            style={{ ...inter, display:'flex', alignItems:'center', justifyContent:'center', gap:'12px', backgroundColor:'#FFD900', color:'#040617', fontSize:'16px', fontWeight:600, padding:'16px 24px', borderRadius:'18px', textDecoration:'none', width:'100%' }}>
            {communityData.buttonText}
            <ArrowIcon size={18} color="#040617" />
          </a>
        </motion.div>
      </div>
    </section>
  )
}