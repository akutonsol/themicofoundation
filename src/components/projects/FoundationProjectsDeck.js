"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, X, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { client, urlFor, pickProjectImage } from "@/sanity/lib/sanity";

const inter = { fontFamily: "'Manrope', sans-serif" };
// Navy and gold, as in the Projects page design.
const GOLD = "#F3AF19";
const NAVY = "#0B1B36";
const NAVY_CARD = "#102445";
const IVORY = "#FAF8F3";

// Split a description so the card shows the opening and the modal continues it.
function splitReading(text, previewChars = 220) {
  const t = (text || '').trim();
  const paras = t.split(/\n{2,}/).map(s => s.trim()).filter(Boolean);
  if (paras.length > 1) return { preview: paras[0], continuation: paras.slice(1).join('\n\n') };
  if (t.length <= previewChars) return { preview: t, continuation: '' };
  let cut = t.lastIndexOf('. ', previewChars);
  if (cut < previewChars * 0.5) cut = t.lastIndexOf(' ', previewChars);
  if (cut < 0) cut = previewChars;
  return { preview: t.slice(0, cut + 1).trim(), continuation: t.slice(cut + 1).trim() };
}

function ProjectRow({ project, index, isActive, onClick }) {
  return (
    <motion.button type="button" onClick={onClick} aria-current={isActive ? 'true' : undefined}
      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className={`fp-row${isActive ? ' is-active' : ''}`}>
      <span className="fp-num" style={inter}>{project.num}</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span className="fp-cat" style={inter}>{project.category}</span>
        <span className="fp-title" style={inter}>{project.title}</span>
      </span>
      <motion.span animate={{ opacity: isActive ? 1 : 0, x: isActive ? 0 : -8 }} transition={{ duration: 0.2 }} style={{ display: 'flex', flexShrink: 0 }}>
        <ArrowRight size={18} color={GOLD} />
      </motion.span>
    </motion.button>
  );
}

function DetailModal({ project, onClose }) {
  // Stop the page behind from scrolling while the popup is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(11,27,54,0.85)', backdropFilter: 'blur(12px)', padding: '24px' }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.94, y: 24, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.94, y: 24, opacity: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} onClick={e => e.stopPropagation()}
        className="proj-modal-card"
        style={{ width: '100%', maxWidth: '1100px', maxHeight: '90vh', overflowY: 'auto', background: NAVY_CARD, borderRadius: '28px', border: '1px solid rgba(243,175,25,0.22)', boxShadow: 'var(--shadow-dark-4)', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
        <div className="proj-modal-img" style={{ position: 'relative', minHeight: '520px', background: NAVY }}>
          {project.image && <img src={project.image} alt={project.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', position: 'absolute', inset: 0 }} />}
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to right, transparent 60%, ${NAVY_CARD})` }} />
          <div style={{ position: 'absolute', top: '24px', left: '24px' }}>
            <span style={{ ...inter, fontSize: '11px', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#0B1B36', background: GOLD, padding: '7px 14px', borderRadius: '100px' }}>{project.category}</span>
          </div>
        </div>
        <div style={{ padding: '48px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginBottom: '32px', marginLeft: 'auto' }}>
              <X size={18} color="white" />
            </button>
            <p style={{ ...inter, fontSize: '12px', color: 'rgba(255,255,255,0.35)', letterSpacing: '0.14em', textTransform: 'uppercase', margin: '0 0 16px' }}>{project.num}</p>
            <h2 style={{ ...inter, fontSize: '42px', fontWeight: 700, color: '#FFFFFF', lineHeight: 0.95, letterSpacing: '-0.04em', margin: '0 0 24px' }}>{project.title}</h2>
            <p style={{ ...inter, fontSize: '17px', lineHeight: 1.7, color: 'rgba(255,255,255,0.6)', margin: 0 }}>{project.restDesc || project.previewDesc}</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', marginTop: '40px' }}>
            <a href={project.href} style={{ ...inter, display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 24px', borderRadius: '100px', border: `1px solid ${project.accent}`, color: project.accent, fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', textDecoration: 'none' }}>
              Learn More <ArrowUpRight size={14} />
            </a>
            <a href={`/pledge?project=${project.slug}`} style={{ ...inter, display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '14px 24px', borderRadius: '100px', background: project.accent, color: '#040617', fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', textDecoration: 'none' }}>
              Pledge Now <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// "Block Campaign · 12 days left" while a project's block campaign is running.
function campaignLabel(c) {
  if (!c?.enabled || !c.startDate || !c.endDate) return null;
  const now = Date.now();
  const start = Date.parse(`${c.startDate}T00:00:00-05:00`);
  const end = Date.parse(`${c.endDate}T23:59:59-05:00`);
  if (now < start || now > end) return null;
  const days = Math.max(1, Math.ceil((end - now) / 86400000));
  return `${c.campaignName?.trim() || 'Block Campaign'} · ${days} day${days === 1 ? '' : 's'} left`;
}

export default function FoundationProjectsDeck() {
  const [active, setActive] = useState(0);
  const [modalProject, setModalProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const data = await client.fetch(`
          *[_type == "project" && status == "active" && approved == true] | order(order asc) {
            _id, title, "slug": slug.current, label, status,
            location, description, image, homeSliderImage, projectsPageImage, projectDetailImage, order,
            "campaign": blockCampaign{ enabled, campaignName, startDate, endDate }
          }
        `);
        if (data?.length > 0) {
          const mapped = data.map((p, i) => {
            const { preview, continuation } = splitReading(p.description || '');
            const placementImage = pickProjectImage(p, 'projectsPage');
            return {
              id: p._id,
              num: String(i + 1).padStart(2, '0'),
              category: campaignLabel(p.campaign) || p.label || 'Active Project',
              title: p.title,
              previewDesc: preview,
              restDesc: continuation,
              image: placementImage ? urlFor(placementImage).width(1200).url() : null,
              accent: GOLD,
              slug: p.slug,
              href: `/projectdetail/${p.slug}`,
            };
          });
          setProjects(mapped);
          // Preselect the project passed via ?project=<slug> (e.g. from a homepage "Learn more").
          const wanted = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('project') : null;
          if (wanted) {
            const idx = mapped.findIndex(p => p.slug === wanted);
            if (idx >= 0) setActive(idx);
          }
        }
      } catch (err) {
        console.error('Error fetching active projects:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProjects();
  }, []);

  if (loading || projects.length === 0) return null;

  const activeProject = projects[Math.min(active, projects.length - 1)];
  const prev = () => setActive(i => (i - 1 + projects.length) % projects.length);
  const next = () => setActive(i => (i + 1) % projects.length);

  return (
    <>
      <section className="fp-hero" style={{ background: `linear-gradient(165deg, #0E2244 0%, ${NAVY} 45%, #081429 100%)`, padding: 'clamp(72px,8vw,112px) clamp(20px,5vw,72px) clamp(100px,9vw,140px)', position: 'relative', overflow: 'hidden' }}>
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(243,175,25,0.07) 1px, transparent 1px)', backgroundSize: '36px 36px', pointerEvents: 'none' }} />
        <div aria-hidden="true" style={{ position: 'absolute', top: '-10%', right: '-8%', width: '720px', height: '720px', background: 'radial-gradient(circle, rgba(243,175,25,0.10) 0%, transparent 65%)', pointerEvents: 'none', borderRadius: '50%' }} />

        <div style={{ maxWidth: '1500px', margin: '0 auto', position: 'relative' }}>
          <div className="fp-head">
            <div>
              <p style={{ ...inter, fontSize: '13px', fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: GOLD, margin: '0 0 18px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ display: 'block', width: '32px', height: '2px', background: GOLD }} />
                Active Initiatives
              </p>
              <h1 style={{ ...inter, fontSize: 'clamp(34px,4.2vw,56px)', fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.04em', color: '#FFFFFF', margin: 0 }}>
                Building The Future<br />
                <span style={{ color: GOLD, position: 'relative', display: 'inline-block', paddingBottom: '0.18em' }}>
                  Through Projects.
                  <svg aria-hidden="true" viewBox="0 0 300 18" preserveAspectRatio="none" style={{ position: 'absolute', left: '2%', bottom: 0, width: '92%', height: '0.22em' }}>
                    <path d="M3 13 C 80 3, 190 2, 297 9" fill="none" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>
            </div>
            <p className="fp-intro" style={{ ...inter, fontSize: 'clamp(16px,1.3vw,19px)', color: 'rgba(255,255,255,0.72)', lineHeight: 1.7, maxWidth: '440px', margin: 0 }}>
              Transformational initiatives supporting education, restoration, and infrastructure development.
            </p>
          </div>

          <div className="projects-main-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <p style={{ ...inter, fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.18em', textTransform: 'uppercase', margin: '0 0 12px' }}>
                {projects.length} Active {projects.length === 1 ? 'Project' : 'Projects'}
              </p>
              {projects.map((p, i) => (
                <ProjectRow key={p.id} project={p} index={i} isActive={i === active} onClick={() => setActive(i)} />
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '28px' }}>
                <button type="button" onClick={prev} aria-label="Previous project" className="fp-ctl"><ChevronLeft size={20} /></button>
                <button type="button" onClick={next} aria-label="Next project" className="fp-ctl"><ChevronRight size={20} /></button>
                <span style={{ ...inter, fontSize: '15px', fontWeight: 600, color: 'rgba(255,255,255,0.55)', marginLeft: '10px', letterSpacing: '0.06em' }}>
                  <span style={{ color: GOLD }}>{String(active + 1).padStart(2, '0')}</span> / {String(projects.length).padStart(2, '0')}
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={activeProject.id}
                initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.98 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                style={{ borderRadius: '24px', overflow: 'hidden', border: '1px solid rgba(243,175,25,0.22)', background: NAVY_CARD, boxShadow: '0 30px 70px rgba(2,8,20,0.45)' }}>
                <div className="fp-card-img" style={{ position: 'relative', height: 'clamp(240px,26vw,400px)', background: '#0d1b2e' }}>
                  {activeProject.image && <img src={activeProject.image} alt={activeProject.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
                  <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to bottom, rgba(11,27,54,0) 55%, ${NAVY_CARD} 100%)` }} />
                  <div style={{ position: 'absolute', top: '20px', left: '20px', right: '70px' }}>
                    <span style={{ ...inter, display: 'inline-block', fontSize: '11px', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: NAVY, background: GOLD, padding: '8px 16px', borderRadius: '100px', boxShadow: '0 6px 18px rgba(0,0,0,0.25)' }}>
                      {activeProject.category}
                    </span>
                  </div>
                  <div style={{ position: 'absolute', top: '20px', right: '20px', ...inter, fontSize: '13px', fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.1em', background: 'rgba(11,27,54,0.55)', backdropFilter: 'blur(6px)', borderRadius: '100px', padding: '6px 12px' }}>
                    {activeProject.num}
                  </div>
                </div>
                <div style={{ padding: 'clamp(24px,2.6vw,36px)' }}>
                  <h3 style={{ ...inter, fontSize: 'clamp(26px,2.6vw,38px)', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.1, letterSpacing: '-0.03em', margin: '0 0 14px' }}>{activeProject.title}</h3>
                  <p style={{ ...inter, fontSize: '16px', lineHeight: 1.7, color: 'rgba(255,255,255,0.7)', margin: '0 0 22px' }}>{activeProject.previewDesc}{activeProject.restDesc ? '…' : ''}</p>
                  <span aria-hidden="true" style={{ display: 'block', width: '44px', height: '3px', borderRadius: '3px', background: GOLD, marginBottom: '24px' }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                    {projects.length > 1 && (
                      <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                        <button type="button" onClick={prev} aria-label="Previous project" className="fp-ctl fp-ctl-sm"><ChevronLeft size={16} /></button>
                        <button type="button" onClick={next} aria-label="Next project" className="fp-ctl fp-ctl-sm"><ChevronRight size={16} /></button>
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: '6px', flex: 1, minWidth: '80px' }}>
                      {projects.map((_, i) => (
                        <button type="button" key={i} onClick={() => setActive(i)} aria-label={`Show project ${i + 1}`} style={{ height: '4px', width: i === active ? '28px' : '8px', borderRadius: '100px', background: i === active ? GOLD : 'rgba(255,255,255,0.2)', border: 'none', cursor: 'pointer', padding: 0, transition: 'all 0.3s ease' }} />
                      ))}
                    </div>
                    <button type="button" onClick={() => setModalProject(activeProject)} className="fp-cta" style={inter}>
                      View Details <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Gold wave into the ivory section below */}
        <svg aria-hidden="true" viewBox="0 0 1440 120" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, bottom: -1, width: '100%', height: 'clamp(56px,7vw,110px)', display: 'block' }}>
          <path d="M0 70 C 320 130, 640 10, 960 50 C 1180 78, 1320 96, 1440 60 L1440 120 L0 120 Z" fill={IVORY} />
          <path d="M0 70 C 320 130, 640 10, 960 50 C 1180 78, 1320 96, 1440 60" fill="none" stroke={GOLD} strokeWidth="3" />
        </svg>

        <style>{`
          .fp-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 32px 56px; margin-bottom: clamp(44px,5vw,72px); flex-wrap: wrap; }
          .fp-intro { border-left: 2px solid ${GOLD}; padding-left: 28px; }
          .projects-main-grid { display: grid; grid-template-columns: 1fr 1.25fr; gap: clamp(28px,4vw,64px); align-items: start; }
          .fp-row { width: 100%; display: flex; align-items: center; gap: 18px; padding: 14px 18px; border-radius: 14px; background: transparent; border: 1px solid transparent; border-bottom-color: rgba(255,255,255,0.08); cursor: pointer; text-align: left; transition: background 0.25s, border-color 0.25s, transform 0.25s; }
          .fp-row:hover { background: rgba(255,255,255,0.04); transform: translateX(4px); }
          .fp-row.is-active { border-color: ${GOLD}; background: rgba(243,175,25,0.08); transform: none; }
          .fp-row:focus-visible, .fp-ctl:focus-visible, .fp-cta:focus-visible { outline: 2px solid ${GOLD}; outline-offset: 3px; }
          .fp-num { width: 40px; height: 40px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 10px; border: 1px solid rgba(243,175,25,0.4); color: ${GOLD}; font-size: 13px; font-weight: 700; letter-spacing: 0.04em; transition: all 0.25s; }
          .fp-row.is-active .fp-num { background: ${GOLD}; border-color: ${GOLD}; color: ${NAVY}; }
          .fp-cat { display: block; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255,255,255,0.5); margin: 0 0 4px; }
          .fp-row.is-active .fp-cat { color: ${GOLD}; }
          .fp-title { display: block; font-size: 17px; font-weight: 600; letter-spacing: -0.01em; color: rgba(255,255,255,0.78); line-height: 1.3; }
          .fp-row.is-active .fp-title { color: #FFFFFF; }
          .fp-ctl { width: 46px; height: 46px; border-radius: 50%; border: 1px solid rgba(243,175,25,0.55); background: transparent; color: #FFFFFF; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; flex-shrink: 0; }
          .fp-ctl:hover { background: ${GOLD}; border-color: ${GOLD}; color: ${NAVY}; }
          .fp-ctl-sm { width: 36px; height: 36px; }
          .fp-cta { display: inline-flex; align-items: center; gap: 8px; padding: 14px 26px; border-radius: 100px; background: ${GOLD}; color: ${NAVY}; font-size: 13px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; border: none; cursor: pointer; transition: transform 0.2s, background 0.2s; margin-left: auto; }
          .fp-cta:hover { transform: translateY(-2px); background: #FFC53D; }
          @media (max-width: 900px) {
            .projects-main-grid { grid-template-columns: 1fr !important; }
            .fp-intro { border-left: 0; padding-left: 0; padding-top: 18px; position: relative; }
            .fp-intro::before { content: ''; position: absolute; top: 0; left: 0; width: 48px; height: 2px; background: ${GOLD}; }
            .proj-modal-card { grid-template-columns: 1fr !important; }
            .proj-modal-img { min-height: 280px !important; height: 280px !important; }
          }
          @media (max-width: 480px) {
            .fp-cta { margin-left: 0; width: 100%; justify-content: center; }
          }
        `}</style>
      </section>

      <AnimatePresence>
        {modalProject && <DetailModal project={modalProject} onClose={() => setModalProject(null)} />}
      </AnimatePresence>
    </>
  );
}