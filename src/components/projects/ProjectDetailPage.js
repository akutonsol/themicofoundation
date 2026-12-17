"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, Play, X } from "lucide-react";
import { client, urlFor, queries, pickProjectImage } from "@/sanity/lib/sanity";

// Extract an 11-char YouTube id from a full URL, youtu.be link, or raw id.
function getYouTubeId(url) {
  if (!url) return null;
  const m = String(url).match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{11}$/.test(url) ? url : null;
}

const staticProjects = [
  {
    slug: "buxton-college", status: "active", label: "Active Project",
    title: "Buxton College", location: "Jamaica, Buxton",
    mediaUrl: "",
    progress: 65, raised: "US$14M", goal: "US$20M", raisedRaw: 14000000, goalRaw: 20000000,
    description: ["The Buxton College Project is a cornerstone initiative by the Mico Foundation, dedicated to preserving and restoring one of Jamaica's most iconic historical landmarks.", "This project aims to fully restore the Buxton Building's structure, renew its learning facilities, and repurpose the space into a vibrant, modern center for academic development.", "With the support of donors, alumni, and community partners, we are working to ensure that Buxton College continues to inspire and serve students and educators for decades to come."],
    donationItems: ["Deteriorating Roof & Ceiling", "Decaying Columns", "Rotten Doors & Windows", "Aged & Peeling Paint", "Modernize and Beautify the Building"],
  },
];

// "US$5.5M", "US$15M", "US$200K" (one decimal at most, trailing .0 dropped)
function formatCurrency(amount) {
  if (!amount) return "US$0";
  const short = (v, unit) => "US$" + (Math.round(v * 10) / 10) + unit;
  if (amount >= 1000000) return short(amount / 1000000, "M");
  if (amount >= 1000) return short(amount / 1000, "K");
  return "US$" + amount;
}

function useCountUp(target, duration = 1800) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        let start = null;
        const step = (ts) => {
          if (!start) start = ts;
          const p = Math.min((ts - start) / duration, 1);
          setCount(Math.floor((1 - Math.pow(1 - p, 3)) * target));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);
  return [count, ref];
}

function StatCounter({ value, label, prefix = "", suffix = "" }) {
  const [count, ref] = useCountUp(typeof value === "number" ? value : 0);
  return (
    <div ref={ref} style={{ textAlign: "center" }}>
      <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: "clamp(26px,3vw,50px)", fontWeight: 800, color: "#F3AF19", margin: 0, lineHeight: 1.05, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>
        {prefix}{typeof value === "number" ? count : value}{suffix}
      </p>
      <p style={{ fontFamily: "'Manrope', sans-serif", fontSize: "14px", color: "rgba(255,255,255,0.45)", textTransform: "uppercase", letterSpacing: "0.14em", margin: "10px 0 0", fontWeight: 500 }}>{label}</p>
    </div>
  );
}

export default function ProjectDetailPage({ slug }) {
  const [project, setProject] = useState(null);
  const [nextProject, setNextProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showVideo, setShowVideo] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const { scrollYProgress } = useScroll();
  const imgScale = useTransform(scrollYProgress, [0, 0.25], [1.08, 1]);
  const imgOpacity = useTransform(scrollYProgress, [0, 0.3], [0.5, 0.25]);

  useEffect(() => {
    async function fetchProject() {
      try {
        const all = await client.fetch(queries.projects);
        if (all?.length) {
          const found = all.find(p => p.slug === slug);
          if (found) {
            const progress = found.targetAmount > 0 ? Math.round((found.amountDonated / found.targetAmount) * 100) : 0;
            setProject({
              slug: found.slug,
              status: found.status,
              label: found.label,
              title: found.title,
              location: found.location,
              mediaUrl: (() => {
                const img = pickProjectImage(found, 'projectDetail');
                return img ? urlFor(img).width(2200).url() : '';
              })(),
              videoUrl: found.videoUrl || null,
              videoFileUrl: found.videoFileUrl || null,
              progress,
              raised: formatCurrency(found.amountDonated),
              goal: formatCurrency(found.targetAmount),
              raisedRaw: found.amountDonated,
              goalRaw: found.targetAmount,
              description: found.description ? found.description.split("\n\n").filter(Boolean) : [],
              storyParagraphs: (found.projectStory || found.description || "").split("\n\n").map(s => s.trim()).filter(Boolean),
              heroDescription: found.heroDescription || "",
              showTitle: found.showTitle !== false,
              titleLogoUrl: found.titleLogo ? urlFor(found.titleLogo).width(700).url() : null,
              titleLogoDescription: found.titleLogoDescription || "",
              donationItems: found.completedItems || [],
              furtherImage: found.furtherDetailsImage ? urlFor(found.furtherDetailsImage).width(1200).url() : null,
              furtherBlocks: (found.furtherDetailsBlocks || []).filter(b => b?.title || b?.body),
            });
            const active = all.filter(p => p.status === "active");
            const idx = active.findIndex(p => p.slug === slug);
            const nxt = active[(idx + 1) % active.length];
            if (nxt?.slug !== slug) setNextProject(nxt);
          } else {
            setProject(staticProjects[0]);
          }
        } else {
          setProject(staticProjects[0]);
        }
      } catch {
        setProject(staticProjects[0]);
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchProject();
    } else {
      setProject(staticProjects[0]);
      setLoading(false);
    }
  }, [slug]);

  // Lightbox: close on Escape, lock background scroll while open
  useEffect(() => {
    if (!showVideo) return;
    const onKey = e => { if (e.key === "Escape") setShowVideo(false); };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [showVideo]);

  useEffect(() => {
    if (!showDetails) return;
    const onKey = e => { if (e.key === "Escape") setShowDetails(false); };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [showDetails]);

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#0B1B36", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <style>{`@keyframes spin2{to{transform:rotate(360deg)}}`}</style>
      <div style={{ width: "48px", height: "48px", border: "2px solid rgba(243,175,25,0.15)", borderTopColor: "#F3AF19", borderRadius: "50%", animation: "spin2 0.7s linear infinite" }} />
    </div>
  );

  if (!project) return null;

  const videoId = getYouTubeId(project.videoUrl);
  const hasVideo = !!(project.videoFileUrl || videoId);
  const hasDetails = (project.furtherBlocks?.length > 0) || (project.description?.length > 0);
  const isBuxton = project.slug === 'project-buxton-restore';
  const logoHero = project.showTitle === false && !!project.titleLogoUrl;

  return (
    <main style={{ background: "#0B1B36" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&display=swap');
        .pd-back { font-family:'Manrope',sans-serif; display:inline-flex; align-items:center; gap:8px; color:rgba(255,255,255,0.4); font-size:14px; text-decoration:none; transition:color 0.2s; font-weight:500; letter-spacing:0.04em; text-transform:uppercase; }
        .pd-back:hover { color:#F3AF19; }
        .pd-back svg { transition:transform 0.2s; }
        .pd-back:hover svg { transform:translateX(-3px); }
        .pd-item:hover { background:rgba(243,175,25,0.06) !important; border-color:rgba(243,175,25,0.2) !important; }
        .pd-next:hover { background:rgba(243,175,25,0.05) !important; transform:translateY(-5px); box-shadow:var(--shadow-dark-4), var(--glow-gold-soft); }
        .pd-next:hover .pd-next-arrow { background:#F3AF19 !important; }

        .pd-watch-btn { display:inline-flex; align-items:center; gap:12px; padding:11px 22px 11px 11px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.14); border-radius:100px; color:#fff; font-family:'Manrope',sans-serif; font-size:14px; font-weight:600; letter-spacing:0.02em; cursor:pointer; transition:background 0.25s, border-color 0.25s, transform 0.2s; }
        .pd-watch-btn:hover { background:rgba(243,175,25,0.12); border-color:rgba(243,175,25,0.4); transform:translateY(-2px); }
        .pd-watch-icon { display:inline-flex; align-items:center; justify-content:center; width:34px; height:34px; border-radius:50%; background:#F3AF19; flex-shrink:0; transition:transform 0.2s; }
        .pd-watch-btn:hover .pd-watch-icon { transform:scale(1.08); }
        .pd-details-btn { display:inline-flex; align-items:center; gap:12px; padding:11px 22px 11px 11px; background:#F3AF19; border:1px solid #F3AF19; border-radius:100px; color:#040617; font-family:'Manrope',sans-serif; font-size:14px; font-weight:700; letter-spacing:0.02em; cursor:pointer; transition:background 0.25s, transform 0.2s, box-shadow 0.25s; }
        .pd-details-btn:hover { background:#ffe24d; transform:translateY(-2px); box-shadow:var(--glow-gold-soft); }
        .pd-details-icon { display:inline-flex; align-items:center; justify-content:center; width:34px; height:34px; border-radius:50%; background:rgba(4,6,23,0.12); flex-shrink:0; }
        .pd-pledge-btn { display:inline-flex; align-items:center; gap:9px; padding:14px 24px; background:transparent; border:1px solid rgba(243,175,25,0.45); border-radius:100px; color:#F3AF19; font-family:'Manrope',sans-serif; font-size:14px; font-weight:700; letter-spacing:0.02em; text-decoration:none; cursor:pointer; transition:background 0.25s, color 0.25s, transform 0.2s; }
        .pd-pledge-btn:hover { background:#F3AF19; color:#040617; transform:translateY(-2px); }
        .pd-lb-close:hover { background:rgba(255,255,255,0.2) !important; }

        .pd-hero-stat { padding:20px 24px; }
        @media (max-width:480px) { .pd-hero-stat { padding:18px 16px; } }
        .pd-used-grid { grid-template-columns:repeat(3, minmax(0, 1fr)); }
        @media (max-width:560px) { .pd-used-grid { grid-template-columns:repeat(2, minmax(0, 1fr)); } .pd-used-stat:last-child { grid-column:1 / -1; } }
        .pd-story-p { text-align:justify; }
        @media (max-width:640px) { .pd-story-p { text-align:left; } }

        .pd-dm-modal { display:grid; grid-template-columns:0.95fr 1.05fr; }
        @media (max-width:820px) { .pd-dm-modal { grid-template-columns:1fr; } .pd-dm-img { min-height:240px !important; } }

        .pd-hero { min-height:100vh; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); position:relative; }
        .pd-used-head { display:grid; grid-template-columns:1fr 1fr; gap:40px; align-items:end; margin-bottom:clamp(48px,6vw,80px); }
        @media (max-width: 900px) {
          .pd-hero { grid-template-columns:minmax(0,1fr); min-height:auto; }
          .pd-hero-img { height:56vh; min-height:320px; order:-1; }
          .pd-hero-text { justify-content:flex-start !important; gap:44px; padding-top:96px !important; padding-bottom:56px !important; }
          .pd-used-head { grid-template-columns:1fr !important; gap:24px !important; }
        }
        @media (max-width: 480px) {
          .pd-next { padding:22px 20px !important; gap:16px !important; }
          .pd-next-arrow { width:44px !important; height:44px !important; }
        }
      `}</style>

      {/* ── VIDEO LIGHTBOX ── */}
      <AnimatePresence>
        {showVideo && hasVideo && (
          <motion.div
            key="pd-lightbox"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setShowVideo(false)}
            style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(11,27,54,0.92)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(16px,4vw,48px)" }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={e => e.stopPropagation()}
              style={{ position: "relative", width: "100%", maxWidth: "1100px", aspectRatio: "16 / 9" }}
            >
              <button
                onClick={() => setShowVideo(false)}
                className="pd-lb-close"
                aria-label="Close video"
                style={{ position: "absolute", top: "-52px", right: "0", width: "40px", height: "40px", borderRadius: "50%", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "background 0.2s" }}
              >
                <X size={20} />
              </button>
              {project.videoFileUrl ? (
                <video
                  src={project.videoFileUrl}
                  controls
                  autoPlay
                  playsInline
                  style={{ width: "100%", height: "100%", borderRadius: "14px", display: "block", background: "#0B1B36", boxShadow: "var(--shadow-dark-4)" }}
                />
              ) : (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
                  title={`${project.title} video`}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ width: "100%", height: "100%", borderRadius: "14px", display: "block", boxShadow: "var(--shadow-dark-4)" }}
                />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── FURTHER DETAILS POPUP ── */}
      <AnimatePresence>
        {showDetails && hasDetails && (
          <motion.div
            key="pd-details"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
            onClick={() => setShowDetails(false)}
            style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(11,27,54,0.9)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "clamp(16px,4vw,44px)" }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 22 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={e => e.stopPropagation()}
              className="pd-dm-modal"
              style={{ position: "relative", width: "100%", maxWidth: "1080px", maxHeight: "88vh", overflow: "hidden", background: "#102445", borderRadius: "24px", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "var(--shadow-dark-4)" }}
            >
              <button
                onClick={() => setShowDetails(false)}
                className="pd-lb-close"
                aria-label="Close"
                style={{ position: "absolute", top: "16px", right: "16px", zIndex: 3, width: "40px", height: "40px", borderRadius: "50%", background: "rgba(11,27,54,0.6)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "background 0.2s" }}
              >
                <X size={20} />
              </button>
              <div className="pd-dm-img" style={{ position: "relative", minHeight: "100%", background: "#0d1b2e" }}>
                {project.furtherImage
                  ? <img src={project.furtherImage} alt={project.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                  : project.mediaUrl && <img src={project.mediaUrl} alt={project.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
              </div>
              <div style={{ padding: "clamp(32px,3.5vw,48px)", overflowY: "auto", maxHeight: "88vh" }}>
                {project.furtherBlocks?.length > 0 ? (
                  project.furtherBlocks.map((b, i) => (
                    <div key={i} style={{ marginBottom: i < project.furtherBlocks.length - 1 ? "28px" : 0 }}>
                      {b.title && <h3 style={{ fontFamily: "'Manrope',sans-serif", fontSize: "clamp(18px,1.8vw,22px)", fontWeight: 700, letterSpacing: "-0.01em", color: "#F3AF19", lineHeight: 1.25, margin: "0 0 10px" }}>{b.title}</h3>}
                      {b.body && b.body.split(/\n{2,}/).map((para, j) => (
                        <p key={j} style={{ fontFamily: "'Manrope',sans-serif", fontSize: "15px", lineHeight: 1.75, color: "rgba(255,255,255,0.72)", margin: "0 0 12px", textAlign: "justify" }}>{para.trim()}</p>
                      ))}
                    </div>
                  ))
                ) : (
                  <>
                    <h3 style={{ fontFamily: "'Manrope',sans-serif", fontSize: "clamp(18px,1.8vw,22px)", fontWeight: 700, letterSpacing: "-0.01em", color: "#F3AF19", lineHeight: 1.25, margin: "0 0 16px" }}>About This Project</h3>
                    {project.description.map((para, i) => (
                      <p key={i} style={{ fontFamily: "'Manrope',sans-serif", fontSize: "15px", lineHeight: 1.75, color: "rgba(255,255,255,0.72)", margin: "0 0 12px", textAlign: "justify" }}>{para}</p>
                    ))}
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── HERO: SPLIT LAYOUT ── */}
      <section className="pd-hero">

        {/* Left — text panel */}
        <div className="pd-hero-text" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "clamp(32px,4vw,56px) clamp(32px,4vw,72px)", background: "#0B1B36", position: "relative", zIndex: 2 }}>

          {/* Top nav */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Link href="/projects" className="pd-back">
              <ArrowLeft size={14} />
              Back to Projects
            </Link>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(243,175,25,0.1)", border: "1px solid rgba(243,175,25,0.2)", borderRadius: "100px", padding: "5px 14px" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#F3AF19" }} />
              <span style={{ fontFamily: "'Manrope',sans-serif", fontSize: "12px", fontWeight: 600, color: "#F3AF19", letterSpacing: "0.1em", textTransform: "uppercase" }}>{project.label || "Active"}</span>
            </div>
          </div>

          {/* Main title block */}
          <div style={logoHero ? { display: "flex", flexDirection: "column", alignItems: "center" } : undefined}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}
              style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "28px" }}>
              <MapPin size={14} color="rgba(255,255,255,0.35)" />
              <span style={{ fontFamily: "'Manrope',sans-serif", fontSize: "13px", color: "rgba(255,255,255,0.35)", letterSpacing: "0.08em" }}>{project.location}</span>
            </motion.div>

            {/* Logo mode order: logo → story → title (all centered as a block, text left-aligned). */}
            {logoHero ? (
              <h1 style={{ margin: 0, display: "flex", justifyContent: "center", width: "100%" }}>
                <motion.img src={project.titleLogoUrl} alt={project.title}
                  initial={{ opacity: 0, y: 48 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  style={{ maxWidth: "min(360px, 74%)", height: "auto", display: "block" }} />
              </h1>
            ) : (
              <motion.h1 initial={{ opacity: 0, y: 48 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                style={{ fontFamily: "'Manrope',sans-serif", fontSize: "clamp(34px, 4.2vw, 56px)", fontWeight: 800, color: "#FFFFFF", lineHeight: 1.05, letterSpacing: "-0.035em", margin: 0, maxWidth: "12ch" }}>
                {project.title}
              </motion.h1>
            )}

            {project.heroDescription && (
              <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25 }}
                style={{ fontFamily: "'Manrope',sans-serif", fontSize: "clamp(16px,1.5vw,19px)", lineHeight: 1.7, color: "rgba(255,255,255,0.55)", margin: "22px 0 0", maxWidth: "540px", fontWeight: 300, textAlign: "left" }}>
                {project.heroDescription}
              </motion.p>
            )}

            {logoHero && project.titleLogoDescription && (() => {
              // Split off the "wall of recognition" line so it can render at a smaller size than the rest.
              const desc = project.titleLogoDescription;
              const splitAt = desc.search(/get your name/i);
              const mainText = splitAt >= 0 ? desc.slice(0, splitAt).trim() : desc;
              const smallText = splitAt >= 0 ? desc.slice(splitAt).trim() : "";
              return (
                <>
                  {mainText && (
                    <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.32 }}
                      style={{ fontFamily: "'Manrope',sans-serif", fontSize: "clamp(19px,2vw,26px)", fontWeight: 700, color: "#FFFFFF", lineHeight: 1.45, letterSpacing: "0", margin: "24px 0 0", maxWidth: "38ch", textAlign: "left" }}>
                      {mainText}
                    </motion.p>
                  )}
                  {smallText && (
                    <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.38 }}
                      style={{ fontFamily: "'Manrope',sans-serif", fontSize: "13px", fontWeight: 700, color: "#FFFFFF", lineHeight: 1.5, letterSpacing: "0", margin: "8px 0 0", maxWidth: "38ch", textAlign: "left" }}>
                      {smallText}
                    </motion.p>
                  )}
                </>
              );
            })()}

            <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, delay: 0.3 }}
              style={{ height: "2px", width: logoHero ? "260px" : undefined, background: "linear-gradient(to right, #F3AF19, transparent)", marginTop: "32px", transformOrigin: "left" }} />

            {/* Watch Video + Further Details CTAs */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginTop: "32px", justifyContent: logoHero ? "center" : undefined }}>
              {hasVideo && (
                <motion.button
                  type="button"
                  onClick={() => setShowVideo(true)}
                  className="pd-watch-btn"
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5 }}
                  aria-label="Watch project video"
                >
                  <span className="pd-watch-icon"><Play size={15} fill="#040617" color="#040617" /></span>
                  <span>Watch the Video</span>
                </motion.button>
              )}
              {hasDetails && (
                <motion.button
                  type="button"
                  onClick={() => setShowDetails(true)}
                  className="pd-details-btn"
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.58 }}
                >
                  <span className="pd-details-icon"><ArrowRight size={15} color="#040617" /></span>
                  <span>Further Details</span>
                </motion.button>
              )}
              <motion.a
                href={`/pledge?project=${project.slug}`}
                className="pd-pledge-btn"
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.64 }}
              >
                <span>Pledge Now</span>
                <ArrowUpRight size={15} />
              </motion.a>
            </div>
          </div>

          {/* Progress + stats */}
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
              <span style={{ fontFamily: "'Manrope',sans-serif", fontSize: "13px", color: "rgba(255,255,255,0.35)", letterSpacing: "0.06em" }}>PROGRESS</span>
              <span style={{ fontFamily: "'Manrope',sans-serif", fontSize: "20px", color: "#F3AF19", fontWeight: 800 }}>{project.progress}%</span>
            </div>
            <div style={{ height: "3px", background: "rgba(255,255,255,0.08)", borderRadius: "100px", overflow: "hidden", marginBottom: "28px" }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${project.progress}%` }} transition={{ duration: 1.4, delay: 0.5, ease: "easeOut" }}
                style={{ height: "100%", background: "linear-gradient(to right, #F3AF19, #FFF3A0)", borderRadius: "100px" }} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gap: "1px", background: "rgba(255,255,255,0.06)", borderRadius: "16px", overflow: "hidden" }}>
              {[{ label: "Raised", value: project.raised, gold: true }, { label: "Goal", value: project.goal }].map((s, i) => (
                <div key={i} className="pd-hero-stat" style={{ background: "#102445" }}>
                  <p style={{ fontFamily: "'Manrope',sans-serif", fontSize: "11px", color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.12em", margin: "0 0 6px" }}>{s.label}</p>
                  <p style={{ fontFamily: "'Manrope',sans-serif", fontSize: "clamp(22px,3vw,40px)", fontWeight: 800, letterSpacing: "-0.02em", color: s.gold ? "#F3AF19" : "rgba(255,255,255,0.7)", margin: 0, lineHeight: 1 }}>{s.value}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right — image panel */}
        <div className="pd-hero-img" style={{ position: "relative", overflow: "hidden" }}>
          {project.mediaUrl ? <motion.img src={project.mediaUrl} alt={project.title} style={{ width: "100%", height: "100%", objectFit: "cover", scale: imgScale, opacity: imgOpacity }} /> : null}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, #0B1B36 0%, rgba(11,27,54,0.2) 40%, rgba(11,27,54,0) 100%)" }} />
          <div style={{ position: "absolute", bottom: "48px", right: "48px", fontFamily: "'Manrope',sans-serif", fontSize: "160px", fontWeight: 800, color: "rgba(255,255,255,0.04)", lineHeight: 1, userSelect: "none" }}>01</div>
        </div>
      </section>

      {/* ── PROJECT STORY ── */}
      <section style={{ background: "#FAFAF7", padding: "clamp(80px,10vw,140px) clamp(24px,5vw,80px)" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <motion.div initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
            style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "56px" }}>
            <div style={{ width: "48px", height: "2px", background: "#0B1B36" }} />
            <span style={{ fontFamily: "'Manrope',sans-serif", fontSize: "12px", fontWeight: 600, color: "#040617", textTransform: "uppercase", letterSpacing: "0.16em" }}>Project Story</span>
          </motion.div>

          <div style={{ display: "flex", flexDirection: "column", gap: "clamp(28px,3vw,44px)" }}>
            {(project.storyParagraphs?.length ? project.storyParagraphs : project.description).map((para, i) => (
              <motion.p key={i} className="pd-story-p" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.7, delay: i * 0.06 }}
                style={{ fontFamily: "'Manrope',sans-serif", fontSize: "clamp(20px,2.2vw,30px)", lineHeight: 1.45, color: "#0B1B36", margin: 0, fontWeight: 600, letterSpacing: "-0.015em" }}>
                {para}
              </motion.p>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW YOUR DONATION IS USED ── */}
      <section style={{ background: "#0B1B36", padding: "clamp(80px,10vw,120px) clamp(24px,5vw,80px)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontFamily: "'Manrope',sans-serif", fontSize: "clamp(100px,18vw,280px)", fontWeight: 800, color: "rgba(243,175,25,0.025)", whiteSpace: "nowrap", pointerEvents: "none", lineHeight: 1, userSelect: "none" }}>BUILD</div>

        <div style={{ maxWidth: "1400px", margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div className="pd-used-head">
            <motion.h2 initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}
              style={{ fontFamily: "'Manrope',sans-serif", fontSize: "clamp(30px, 3vw, 44px)", fontWeight: 800, color: "#FFFFFF", margin: 0, lineHeight: 1.1, letterSpacing: "-0.035em" }}>
              How Your<br /><em style={{ color: "#F3AF19", fontStyle: "normal" }}>Donation</em><br />Is Used
            </motion.h2>
            <motion.p className="pd-story-p" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.15 }}
              style={{ fontFamily: "'Manrope',sans-serif", fontSize: "clamp(16px,1.6vw,20px)", color: "rgba(255,255,255,0.4)", lineHeight: 1.7, margin: 0, fontWeight: 300 }}>
              Every dollar donated goes directly toward restoring and transforming {project.title} into a world-class educational institution.
            </motion.p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "12px" }}>
            {project.donationItems.map((item, i) => (
              <motion.div key={i} className="pd-item" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.07 }}
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "18px", padding: "28px 24px", display: "flex", gap: "18px", alignItems: "flex-start", boxShadow: "var(--shadow-dark-3)", transition: "background 0.2s, border-color 0.2s", cursor: "default" }}>
                <span style={{ fontFamily: "'Manrope',sans-serif", fontSize: "13px", fontWeight: 700, color: "rgba(243,175,25,0.5)", minWidth: "28px", marginTop: "2px" }}>0{i + 1}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ width: "28px", height: "2px", background: "#F3AF19", borderRadius: "1px", marginBottom: "14px", opacity: 0.6 }} />
                  <p style={{ fontFamily: "'Manrope',sans-serif", fontSize: "17px", color: "rgba(255,255,255,0.8)", lineHeight: 1.5, margin: 0, fontWeight: 400 }}>{item}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2 }}
            className="pd-used-grid" style={{ display: "grid", gap: "1px", background: "rgba(255,255,255,0.04)", borderRadius: "20px", overflow: "hidden", marginTop: "48px" }}>
            {[
              { label: "Fundraising Goal", value: project.goal, prefix: "", suffix: "" },
              { label: "Total Raised", value: project.raised, prefix: "", suffix: "" },
              { label: "Percent Funded", value: project.progress, prefix: "", suffix: "%" },
            ].map((s, i) => (
              <div key={i} className="pd-used-stat" style={{ padding: "32px 24px", background: i === 1 ? "rgba(243,175,25,0.08)" : "#102445", borderLeft: i > 0 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                <StatCounter value={s.value} label={s.label} prefix={s.prefix} suffix={s.suffix} />
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── NEXT PROJECT ── */}
      {nextProject && (
        <section style={{ background: "#0B1B36", padding: "clamp(48px,6vw,80px) clamp(24px,5vw,80px)", borderTop: "1px solid rgba(255,255,255,0.04)" }}>
          <div style={{ maxWidth: "1400px", margin: "0 auto", display: "flex", justifyContent: "flex-end" }}>
            <Link href={`/projectdetail/${nextProject.slug}`} className="pd-next" style={{ display: "flex", alignItems: "center", gap: "28px", maxWidth: "100%", boxSizing: "border-box", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "20px", padding: "28px 36px", textDecoration: "none", boxShadow: "var(--shadow-dark-3)", transition: "background 0.25s, transform var(--dur-base) var(--ease-emphasized), box-shadow var(--dur-base) var(--ease-emphasized)" }}>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontFamily: "'Manrope',sans-serif", fontSize: "11px", color: "rgba(255,255,255,0.25)", textTransform: "uppercase", letterSpacing: "0.14em", margin: "0 0 8px" }}>Next Project</p>
                <p style={{ fontFamily: "'Manrope',sans-serif", fontSize: "clamp(22px,2.8vw,36px)", color: "#FFFFFF", margin: 0, lineHeight: 1.1, fontWeight: 800, letterSpacing: "-0.02em" }}>{nextProject.title}</p>
              </div>
              <div className="pd-next-arrow" style={{ width: "56px", height: "56px", borderRadius: "50%", background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.25s" }}>
                <ArrowRight size={22} color="rgba(255,255,255,0.6)" />
              </div>
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}