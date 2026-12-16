"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { client, urlFor, queries } from "@/sanity/lib/sanity";

const inter = { fontFamily: "'Manrope', sans-serif" };

// Board members come from the CMS (Trustees). Nothing is shown until they load.
const staticTeam = [];

function TrusteeCard({ member, index, onOpen }) {
  return (
    <motion.button
      type="button"
      onClick={() => onOpen(member)}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      className="ct-card"
    >
      <div className="ct-img-wrap">
        {member.image ? <img src={member.image} alt={member.name} className="ct-img" /> : <div className="ct-img" aria-hidden="true" style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(160deg,#1a2236,#0b1020)", color: "#F3AF19", fontSize: "2.4rem", letterSpacing: "0.04em", width: "100%", height: "100%", minHeight: "120px" }}>{(member.name || "").split(" ").filter(w => /^[A-Za-z]/.test(w)).map((w) => w[0]).slice(0, 2).join("")}</div>}
        <span className="ct-view">View profile →</span>
      </div>
      <div className="ct-meta">
        <h3 className="ct-name" style={inter}>{member.name}</h3>
        <p className="ct-role" style={inter}>{member.role}</p>
      </div>
    </motion.button>
  );
}

function ProfileModal({ member, onClose }) {
  useEffect(() => {
    if (!member) return;
    const onKey = e => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [member, onClose]);

  return (
    <AnimatePresence>
      {member && (
        <>
          <motion.div className="ct-overlay"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <div className="ct-modal-wrap" onClick={onClose}>
            <motion.div className="ct-modal"
              initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ type: "spring", damping: 26, stiffness: 260 }}
              onClick={e => e.stopPropagation()}
            >
              <button type="button" className="ct-close" onClick={onClose} aria-label="Close">
                <svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
              </button>
              <div className="ct-modal-img">
                {member.image ? <img src={member.image} alt={member.name} /> : <div aria-hidden="true" style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(160deg,#1a2236,#0b1020)", color: "#F3AF19", fontSize: "2.4rem", letterSpacing: "0.04em", width: "100%", height: "100%", minHeight: "120px" }}>{(member.name || "").split(" ").filter(w => /^[A-Za-z]/.test(w)).map((w) => w[0]).slice(0, 2).join("")}</div>}
              </div>
              <div className="ct-modal-body">
                <p className="ct-modal-eyebrow" style={inter}>Board of Trustees</p>
                <h2 className="ct-modal-name" style={inter}>{member.name}</h2>
                <p className="ct-modal-role" style={inter}>{member.role}</p>
                <div className="ct-modal-divider" />
                <p className="ct-modal-bio" style={inter}>{member.bio}</p>
                {member.email && (
                  <a href={`mailto:${member.email}`} className="ct-modal-email" style={inter}>{member.email}</a>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

const DEFAULT_CHAIR = {
  name: 'Joe Bartley',
  role: 'Lead Trustee',
  profile: [
    "Joe Bartley serves as Lead Trustee of The Mico Foundation, bringing decades of leadership and a deep commitment to educational advancement across Jamaica and the Caribbean.",
    "His stewardship focuses on safeguarding the mission, legacy, and long-term sustainability of The Mico University College.",
  ],
};

export default function TeamProfileFeature() {
  const [team, setTeam] = useState(staticTeam);
  const [selected, setSelected] = useState(null);
  const [chair, setChair] = useState(DEFAULT_CHAIR);

  useEffect(() => {
    async function fetchBoardMembers() {
      try {
        const data = await client.fetch(queries.trustees);
        if (data?.length > 0) {
          setTeam(data.map(m => ({
            name: m.name,
            role: m.role,
            email: m.email || '',
            bio: m.bio || '',
            image: m.photo ? urlFor(m.photo).width(800).url() : '',
          })));
        }
      } catch (error) {
        console.error('Error fetching board members:', error);
      }
    }
    async function fetchChair() {
      try {
        const d = await client.fetch(queries.trusteeLeader);
        if (d) {
          setChair({
            name: d.name || DEFAULT_CHAIR.name,
            role: d.role || DEFAULT_CHAIR.role,
            profile: d.profile
              ? d.profile.split(/\n{2,}/).map(s => s.trim()).filter(Boolean)
              : DEFAULT_CHAIR.profile,
          });
        }
      } catch (error) {
        console.error('Error fetching chair profile:', error);
      }
    }
    fetchBoardMembers();
    fetchChair();
  }, []);

  return (
    <section className="ct-section">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap');

        .ct-section { position: relative; overflow: hidden; background: #0B1B36; padding: clamp(64px,8vw,110px) clamp(24px,5vw,80px); }
        .ct-section::before { content:''; position:absolute; top:-180px; right:-140px; width:520px; height:520px; border-radius:50%; background: radial-gradient(circle, rgba(243,175,25,0.10) 0%, rgba(243,175,25,0) 70%); pointer-events:none; }
        .ct-inner { position: relative; z-index: 1; max-width: 1440px; margin: 0 auto; }

        .ct-head-row { display:grid; grid-template-columns: 1fr 1fr; align-items:start; gap: clamp(28px,4vw,64px); margin: 0 0 clamp(36px,5vw,52px); }
        @media (max-width: 900px) { .ct-head-row { grid-template-columns: 1fr; } }
        .ct-head { max-width: 720px; }
        .ct-chair { border-left: 1px solid rgba(255,255,255,0.12); padding-left: clamp(24px,3vw,40px); }
        @media (max-width: 900px) { .ct-chair { border-left: none; padding-left: 0; border-top: 1px solid rgba(255,255,255,0.12); padding-top: 28px; } }
        .ct-chair-link { display:inline-flex; align-items:center; gap:8px; background:transparent; color:#F3AF19; font-family:'Manrope',sans-serif; font-size:13px; font-weight:700; letter-spacing:0.02em; padding:4px 0; margin:0 0 14px; border:none; border-bottom:1px solid rgba(243,175,25,0.4); text-decoration:none; cursor:pointer; transition: color 0.2s, border-color 0.2s; }
        .ct-chair-link:hover { color:#fff; border-color:#fff; }
        .ct-chair-name { font-family:'Manrope',sans-serif; font-size: clamp(24px,2.4vw,32px); font-weight:800; letter-spacing:-0.02em; color:#fff; margin:0 0 16px; line-height:1.05; }
        .ct-chair-body p { font-family:'Manrope',sans-serif; font-size:15px; line-height:1.75; color:rgba(255,255,255,0.6); margin:0 0 12px; text-align: justify; }
        .ct-chair-body p:last-child { margin-bottom:0; }
        .ct-eyebrow { display:inline-flex; align-items:center; gap:12px; font-family:'Manrope',sans-serif; font-size:12px; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:#F3AF19; margin:0 0 18px; }
        .ct-eyebrow .bar { width:32px; height:2px; background:#F3AF19; }
        .ct-title { font-family:'Manrope',sans-serif; font-size: clamp(30px, 3vw, 44px); font-weight:800; letter-spacing:-0.04em; line-height:1; color:#fff; margin:0; }
        .ct-sub { font-family:'Manrope',sans-serif; font-size: clamp(15px,1.3vw,18px); line-height:1.65; color:rgba(255,255,255,0.55); margin: 18px 0 0; text-align: justify; }

        .ct-grid { display:grid; grid-template-columns: repeat(5, minmax(0,1fr)); gap: clamp(14px,1.4vw,22px); }
        @media (max-width: 1100px) { .ct-grid { grid-template-columns: repeat(3, minmax(0,1fr)); } }
        @media (max-width: 640px)  { .ct-grid { grid-template-columns: repeat(2, minmax(0,1fr)); } }

        .ct-card { display:flex; flex-direction:column; text-align:left; padding:0; background:none; border:none; cursor:pointer; }
        .ct-img-wrap { position:relative; width:100%; aspect-ratio: 4/5; border-radius:18px; overflow:hidden; background:#102445; border:1px solid rgba(255,255,255,0.08); box-shadow: var(--shadow-dark-2); transition: box-shadow var(--dur-base) var(--ease-emphasized); }
        .ct-card:hover .ct-img-wrap { box-shadow: var(--shadow-dark-4), var(--glow-gold-soft); }
        .ct-img { width:100%; height:100%; object-fit:cover; object-position: top center; transition: transform .5s ease, filter .4s ease; filter: grayscale(0.15); }
        .ct-card:hover .ct-img { transform: scale(1.05); filter: grayscale(0); }
        .ct-img-wrap::after { content:''; position:absolute; inset:0; border-radius:18px; box-shadow: inset 0 0 0 0 rgba(243,175,25,0); transition: box-shadow .3s ease; pointer-events:none; }
        .ct-card:hover .ct-img-wrap::after { box-shadow: inset 0 0 0 2px rgba(243,175,25,0.85); }
        .ct-view { position:absolute; left:0; right:0; bottom:0; padding:34px 16px 14px; font-family:'Manrope',sans-serif; font-size:13px; font-weight:700; letter-spacing:0.02em; color:#F3AF19; background:linear-gradient(to top, rgba(11,27,54,0.9), rgba(11,27,54,0)); opacity:0; transform: translateY(8px); transition: opacity .3s ease, transform .3s ease; }
        .ct-card:hover .ct-view { opacity:1; transform: translateY(0); }
        .ct-meta { padding: 14px 2px 0; }
        .ct-name { font-family:'Manrope',sans-serif; font-size: clamp(15px,1.1vw,18px); font-weight:700; letter-spacing:-0.02em; line-height:1.2; color:#fff; margin:0; }
        .ct-role { font-family:'Manrope',sans-serif; font-size:13px; font-weight:500; color:rgba(255,255,255,0.5); margin:4px 0 0; }

        .ct-overlay { position:fixed; inset:0; background:rgba(11,27,54,0.72); backdrop-filter:blur(5px); z-index:4000; }
        .ct-modal-wrap { position:fixed; inset:0; z-index:4001; display:flex; align-items:center; justify-content:center; padding: clamp(16px,4vw,48px); }
        .ct-modal { position:relative; width:100%; max-width:880px; max-height:88vh; overflow:hidden; background:#102445; border:1px solid rgba(243,175,25,0.22); border-radius:24px; display:grid; grid-template-columns: 0.9fr 1.1fr; box-shadow:0 40px 100px rgba(0,0,0,0.6); }
        .ct-modal-img { background:#102445; }
        .ct-modal-img img { width:100%; height:100%; object-fit:cover; object-position: top center; display:block; }
        .ct-modal-body { padding: clamp(32px,4vw,48px); overflow-y:auto; }
        .ct-modal-eyebrow { font-size:12px; font-weight:700; letter-spacing:0.2em; text-transform:uppercase; color:#F3AF19; margin:0 0 12px; }
        .ct-modal-name { font-size: clamp(28px,3.4vw,40px); font-weight:800; letter-spacing:-0.03em; line-height:1.02; color:#fff; margin:0; }
        .ct-modal-role { font-size:16px; font-weight:500; color:rgba(255,255,255,0.55); margin:10px 0 0; }
        .ct-modal-divider { height:1px; background:rgba(255,255,255,0.1); margin: clamp(22px,3vw,30px) 0; }
        .ct-modal-bio { font-size: clamp(15px,1.3vw,17px); line-height:1.75; color:rgba(255,255,255,0.72); margin:0; }
        .ct-modal-email { display:inline-block; margin-top:26px; font-size:14px; font-weight:600; color:#F3AF19; text-decoration:none; border-bottom:1px solid rgba(243,175,25,0.4); padding-bottom:2px; }
        .ct-close { position:absolute; top:16px; right:16px; z-index:2; width:40px; height:40px; border-radius:50%; border:1px solid rgba(255,255,255,0.18); background:rgba(11,27,54,0.7); color:#fff; cursor:pointer; display:flex; align-items:center; justify-content:center; transition: background .2s; }
        .ct-close:hover { background:rgba(255,255,255,0.14); }
        .ct-close svg { width:20px; height:20px; }
        @media (max-width: 720px) {
          .ct-modal { grid-template-columns: 1fr; max-height:90vh; overflow-y:auto; }
          .ct-modal-img { aspect-ratio: 3/2; }
        }
      `}</style>

      <div className="ct-inner">
        <div className="ct-head-row">
          <motion.header className="ct-head"
            initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
          >
            <span className="ct-eyebrow"><span className="bar" /> Board of Trustees</span>
            <h2 className="ct-title">Lady Mico Trustees</h2>
            <p className="ct-sub">The stewards entrusted with safeguarding the mission, legacy, and future of The Mico.</p>
          </motion.header>

          <motion.div className="ct-chair"
            initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.1 }}
          >
            <button type="button" className="ct-chair-link" onClick={() => window.dispatchEvent(new Event('open-chairmans-message'))}>
              Chairman&rsquo;s Message
              <svg viewBox="0 0 20 20" fill="none" aria-hidden width="14" height="14"><path d="M4 10h12M12 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
            <h3 className="ct-chair-name">{chair.name}</h3>
            <div className="ct-chair-body">
              {chair.profile.map((para, i) => <p key={i}>{para}</p>)}
            </div>
          </motion.div>
        </div>

        <div className="ct-grid">
          {team.map((member, i) => (
            <TrusteeCard key={member.name} member={member} index={i} onOpen={setSelected} />
          ))}
        </div>
      </div>

      <ProfileModal member={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
