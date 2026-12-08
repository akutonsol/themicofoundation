"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { client, urlFor, queries } from "@/sanity/lib/sanity";

const inter = { fontFamily: "'Manrope', sans-serif" };

// Decode HTML entities (e.g. &#39; → ') that can come from the CMS
function decode(str = "") {
  return String(str)
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

const staticFormerTrustees = [
  { id: 1, years: "1821-1836", name: "Sir Stephen Lushington", description: "A British judge, Member of Parliament, and a radical for the abolition of slavery and capital punishment. He was influential in the transfer of the funds of the Lady Mico Charity to establish educational institutions in the West Indies.", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80" },
  { id: 2, years: "1836-1845", name: "Sir Thomas Fowell Buxton", description: "The first chairman of the Lady Mico Charity from 1836–1845, and superintendent of the Negro Education Grant. Under his leadership, four teachers' colleges and 300 elementary schools were set up by the charity in the British colonies of Mauritius, the Seychelles, and the West Indies.", image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=80" },
  { id: 3, years: "Trustee 1984-2015", name: "Professor The Honourable Errol Miller, OJ CD", description: "The first citizen outside of the United Kingdom to become a Trustee of the Lady Mico Trust. Professor Miller became a Trustee in 1984 and was instrumental in the modern partnership between the Lady Mico Trust and The Mico Foundation.", image: "https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=1200&q=80" },
];

function TrusteeCard({ trustee, index }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="ft-card"
    >
      <div className="ft-bar" />
      <div className="ft-img-wrap">
        <img src={trustee.image} alt={decode(trustee.name)} className="ft-img" />
      </div>
      <div className="ft-body">
        <h3 className="ft-name" style={inter}>{decode(trustee.name)}</h3>
        {trustee.years && <p className="ft-tenure" style={inter}>{decode(trustee.years)}</p>}
        <div className="ft-divider" />
        <p className="ft-bio" style={inter}>{decode(trustee.description)}</p>
      </div>
    </motion.article>
  );
}

const DEFAULT_READING = [
  "The bequest of Lady Jane Mico dates to 1670, when she left one thousand pounds in her will to ransom Christians held captive by the Barbary corsairs of North Africa. As the need for such ransoms faded, the fund lay dormant in the Court of Chancery for more than a century and a half, quietly accumulating interest.",
  "In 1835, following the abolition of slavery throughout the British Empire, the accumulated sum was directed by Sir Thomas Fowell Buxton and his fellow reformers toward a new and enduring purpose — the education of the newly emancipated peoples of the West Indies. From that reimagined bequest sprang the Lady Mico Charity, and with it the teachers’ colleges and schools whose legacy The Mico Foundation carries forward today.",
];

export default function FormerTrusteesSection() {
  const [trustees, setTrustees] = useState(staticFormerTrustees);
  const [reading, setReading] = useState(DEFAULT_READING);
  const [leftImg, setLeftImg] = useState(null);
  const [rightImg, setRightImg] = useState(null);
  const [rightNarrative, setRightNarrative] = useState([]);

  useEffect(() => {
    async function fetchTrustees() {
      try {
        const data = await client.fetch(queries.formerTrustees);
        if (data?.length > 0) {
          setTrustees(data.map(t => ({
            id: t._id,
            years: t.years,
            name: t.name,
            description: t.description,
            image: t.photo ? urlFor(t.photo).width(900).url() : staticFormerTrustees[0].image,
          })));
        }
      } catch (error) {
        console.error('Error fetching former trustees:', error);
      }
    }
    async function fetchPerspective() {
      try {
        const d = await client.fetch(queries.historicalPerspective);
        if (d?.reading) {
          const paras = d.reading.split(/\n{2,}/).map(s => s.trim()).filter(Boolean);
          if (paras.length) setReading(paras);
        }
        // Left image falls back to the legacy single "image" field.
        const left = d?.leftImage || d?.image;
        if (left) setLeftImg(urlFor(left).width(800).url());
        if (d?.rightImage) setRightImg(urlFor(d.rightImage).width(800).url());
        if (d?.rightNarrative) {
          setRightNarrative(d.rightNarrative.split(/\n{2,}/).map(s => s.trim()).filter(Boolean));
        }
      } catch (error) {
        console.error('Error fetching historical perspective:', error);
      }
    }
    fetchTrustees();
    fetchPerspective();
  }, []);

  return (
    <section className="ft-section">
      <style>{`
        .ft-section { position: relative; overflow: hidden; background: #FAFAF7; padding: clamp(64px,8vw,110px) clamp(16px,2.4vw,40px); }
        .ft-glow-a { position:absolute; top:-160px; right:-120px; width:460px; height:460px; border-radius:50%; background: radial-gradient(circle, rgba(245,183,0,0.10) 0%, rgba(245,183,0,0) 70%); pointer-events:none; }
        .ft-glow-b { position:absolute; bottom:-180px; left:-140px; width:480px; height:480px; border-radius:50%; background: radial-gradient(circle, rgba(4,6,23,0.05) 0%, rgba(4,6,23,0) 70%); pointer-events:none; }
        .ft-inner { position: relative; z-index: 1; max-width: 2000px; margin: 0 auto; }

        .ft-chair-link-wrap { display:flex; justify-content:center; margin: 0 0 20px; }
        .ft-chair-link { display:inline-flex; align-items:center; gap:8px; background:transparent; color:#B8860B; font-family:'Manrope',sans-serif; font-size:14px; font-weight:700; letter-spacing:0.02em; padding:4px 0; border:none; border-bottom:1px solid rgba(184,134,11,0.4); text-decoration:none; cursor:pointer; transition: color 0.2s, border-color 0.2s; }
        .ft-chair-link:hover { color:#040617; border-color:#040617; }
        .ft-eyebrow { display:flex; align-items:center; justify-content:center; gap:12px; margin: 0 0 14px; }
        .ft-eyebrow span { font-family:'Manrope',sans-serif; font-size:12px; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:#B8860B; }
        .ft-eyebrow .bar { width:32px; height:2px; background:#f3af19; }
        .ft-title { text-align:center; font-family:'Manrope',sans-serif; font-size: clamp(42px,6vw,72px); font-weight:800; letter-spacing:-0.04em; color:#040617; line-height:1; margin:0 0 clamp(24px,3.5vw,36px); }
        .ft-reading-block { margin-top: clamp(28px,3.5vw,44px); padding-top: 0; }
        .ft-reading { max-width: 860px; margin: 0 auto; }
        .ft-reading p { font-family:'Manrope',sans-serif; font-size: clamp(16px,1.35vw,19px); line-height:1.85; color:#4A4C5A; margin:0 0 20px; text-align: justify; }
        .ft-reading p:last-child { margin-bottom:0; }
        .ft-reading p:first-child::first-letter { font-size: 3.4em; line-height:0.8; font-weight:800; float:left; margin:6px 12px 0 0; color:#B8860B; }
        .ft-reading-cols { clear:both; max-width:820px; margin: clamp(32px,5vw,52px) auto 0; display:grid; grid-template-columns:1fr 1fr; gap: clamp(20px,3vw,36px); align-items:stretch; }
        .ft-rc-col { display:flex; flex-direction:column; }
        .ft-rc-imgwrap { border-radius:16px; overflow:hidden; box-shadow: var(--shadow-3); }
        .ft-rc-imgwrap img { display:block; width:100%; height:auto; }
        /* left column image stretches to match the taller right column (image + narrative) */
        .ft-reading-cols > .ft-rc-col:first-child .ft-rc-imgwrap { flex:1; }
        .ft-reading-cols > .ft-rc-col:first-child .ft-rc-imgwrap img { height:100%; object-fit:cover; }
        .ft-rc-narrative { margin-top:18px; }
        .ft-rc-narrative p { font-family:'Manrope',sans-serif; font-size:15px; line-height:1.7; color:#4A4C5A; margin:0 0 14px; text-align: justify; }
        .ft-rc-narrative p:last-child { margin-bottom:0; }
        @media (max-width:640px) { .ft-reading-cols { grid-template-columns:1fr; max-width:420px; } }

        .ft-grid { display:grid; grid-auto-flow: column; grid-auto-columns: minmax(0,1fr); gap: clamp(20px,2.2vw,32px); align-items: start; }
        @media (max-width: 980px) { .ft-grid { grid-auto-flow: row; grid-auto-columns: auto; grid-template-columns: 1fr; max-width: 460px; margin: 0 auto; } }

        .ft-card { display:flex; flex-direction:column; background:#fff; border:1px solid rgba(4,6,23,0.07); border-radius:22px; overflow:hidden; box-shadow: var(--shadow-2); transition: transform var(--dur-base) var(--ease-emphasized), box-shadow var(--dur-base) var(--ease-emphasized); }
        .ft-card:hover { transform: translateY(-6px); box-shadow: var(--shadow-4); }
        .ft-bar { height:5px; width:100%; background:#f3af19; }
        .ft-img-wrap { width:100%; height: clamp(320px,32vw,380px); overflow:hidden; background: linear-gradient(160deg, #EFE9DC 0%, #E4DCC9 100%); display:flex; align-items:center; justify-content:center; }
        .ft-img { width:100%; height:100%; object-fit:contain; object-position: center; transition: transform .4s ease; }
        .ft-card:hover .ft-img { transform: scale(1.03); }
        .ft-body { padding: clamp(24px,2vw,30px); display:flex; flex-direction:column; gap:14px; }
        .ft-years { width:fit-content; background:#FFF7CC; color:#8A6D00; font-family:'Manrope',sans-serif; font-size:12px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; padding:6px 14px; border-radius:100px; }
        .ft-name { font-family:'Manrope',sans-serif; font-size:clamp(18px,1.5vw,22px); font-weight:700; line-height:1.2; letter-spacing:-0.02em; color:#040617; margin:0; }
        .ft-tenure { font-size:13px; font-weight:500; letter-spacing:0.02em; color:#8A8C99; margin:-6px 0 0; }
        .ft-divider { height:1px; width:100%; background:rgba(4,6,23,0.07); }
        .ft-bio { font-family:'Manrope',sans-serif; font-size:15px; line-height:1.72; color:#5A5C6B; margin:0; text-align: justify; }
      `}</style>

      <div className="ft-glow-a" />
      <div className="ft-glow-b" />

      <div className="ft-inner">
        <motion.div
          initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
        >
          <div className="ft-chair-link-wrap">
            <button type="button" className="ft-chair-link" onClick={() => window.dispatchEvent(new Event('open-chairmans-message'))}>
              Chairman&rsquo;s Message
            </button>
          </div>
          <div className="ft-eyebrow">
            <span className="bar" />
            <span>The Lady Mico Trust</span>
            <span className="bar" />
          </div>
          <h2 className="ft-title">An Historical Perspective</h2>
        </motion.div>

        <div className="ft-grid">
          {trustees.map((trustee, i) => <TrusteeCard key={trustee.id} trustee={trustee} index={i} />)}
        </div>

        {/* ── The Lady Mico Trust — reading ── */}
        <motion.div
          className="ft-reading-block"
          initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
        >
          <div className="ft-reading">
            {reading.map((para, i) => <p key={i}>{para}</p>)}
          </div>
          {(leftImg || rightImg || rightNarrative.length > 0) && (
            <div className="ft-reading-cols">
              <div className="ft-rc-col">
                {leftImg && (
                  <div className="ft-rc-imgwrap">
                    <img src={leftImg} alt="The Lady Mico Trust" />
                  </div>
                )}
              </div>
              <div className="ft-rc-col">
                {rightImg && (
                  <div className="ft-rc-imgwrap">
                    <img src={rightImg} alt="The Lady Mico Trust" />
                  </div>
                )}
                {rightNarrative.length > 0 && (
                  <div className="ft-rc-narrative">
                    {rightNarrative.map((para, i) => <p key={i}>{para}</p>)}
                  </div>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
