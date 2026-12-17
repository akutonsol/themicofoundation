"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@sanity/client";

const inter = { fontFamily: "'Manrope', sans-serif" };

const sanityClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  useCdn: false,
  apiVersion: "2024-01-01",
  perspective: "published",
});

const staticProjects = [
  { id: 1, title: "Student Scholarship Fund", description: "Supporting deserving students through scholarships, tuition assistance, educational supplies, and access to academic opportunity.", image: null },
  { id: 2, title: "Historic Restoration", description: "Preserving the historical legacy of The Mico through restoration, conservation, and infrastructure renewal projects.", image: null },
  { id: 3, title: "Campus Development", description: "Improving learning environments, classrooms, technology infrastructure, and campus spaces for future generations.", image: null },
  { id: 4, title: "Community Outreach", description: "Expanding educational access and community-centered initiatives across Jamaica and the wider Caribbean.", image: null },
];

const GOLD = "#F3AF19";
const NAVY = "#0B1B36";

function AccordionItem({ project, isOpen, onToggle, showImage, onHover, onLeave }) {
  return (
    <div className={`fpa-item relative border-b border-[#0B1B36]/10${isOpen ? " is-open" : ""}`} onMouseEnter={onHover} onMouseLeave={onLeave}>
      <button type="button" onClick={onToggle} aria-expanded={isOpen} className="fpa-btn w-full py-7 text-left sm:py-8">
        <div className="grid grid-cols-[1fr_52px] items-center gap-6 sm:gap-8">
          {/* On large screens the photo sits on the right, so the wording stops short of it */}
          <div className={project.image ? "lg:pr-[380px]" : undefined}>
            <h3 className="fpa-title text-[24px] font-semibold leading-[1.15] tracking-[-0.03em] sm:text-[32px] lg:text-[38px]" style={inter}>
              {project.title}
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="mt-4 max-w-[760px] text-[17px] leading-[1.7] text-[#4A4D5E] sm:text-[19px]" style={inter}>
                    {project.description}
                  </p>
                  {/* Smaller screens: the photo sits under the wording */}
                  {project.image && (
                    <div className="mt-5 aspect-[1.15/1] max-w-[420px] overflow-hidden rounded-[14px] border border-[#F3AF19]/40 lg:hidden">
                      <img src={project.image} alt={project.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <motion.div
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={{ duration: 0.2 }}
            className="fpa-plus flex h-[52px] w-[52px] items-center justify-center rounded-full border text-[30px] font-light leading-none"
            style={inter}
            aria-hidden="true"
          >
            +
          </motion.div>
        </div>
      </button>
      <AnimatePresence>
        {showImage && project.image && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96, x: 24 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.96, x: 24 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute right-0 top-1/2 hidden -translate-y-1/2 lg:block"
            style={{ width: "340px", right: "96px" }}
          >
            <div className="relative aspect-[1.15/1] overflow-hidden rounded-[14px] border border-[#F3AF19]/40" style={{ boxShadow: "0 24px 50px rgba(11,27,54,0.25)" }}>
              <img src={project.image} alt={project.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProjectSponsorsSection() {
  // The first project starts open, with its photo showing
  const [openId, setOpenId] = useState(staticProjects[0].id);
  const [hoveredId, setHoveredId] = useState(null);
  const [projects, setProjects] = useState(staticProjects);

  useEffect(() => {
    sanityClient
      .fetch('*[_type == "projectInitiative"] | order(order asc) { _id, title, description, "image": image.asset->url }')
      .then(data => {
        if (data && data.length > 0) {
          setOpenId(data[0]._id);
          setProjects(data.map(p => ({
            id: p._id,
            title: p.title,
            description: p.description || "",
            image: p.image || null,
          })));
        }
      })
      .catch(err => console.error("ProjectSponsorsSection fetch error:", err));
  }, []);

  const toggleItem = (id) => setOpenId(openId === id ? null : id);

  return (
    <section className="relative w-full overflow-hidden bg-[#FAF8F3] px-6 py-20 sm:px-10 md:px-16 lg:px-20 lg:py-28">
      <style>{`
        .fpa-title { color: ${NAVY}; transition: color 0.2s; }
        .fpa-btn:hover .fpa-title, .fpa-item.is-open .fpa-title { color: #C98A06; }
        .fpa-plus { color: ${GOLD}; border-color: rgba(243,175,25,0.55); transition: background 0.2s, color 0.2s; }
        .fpa-btn:hover .fpa-plus, .fpa-item.is-open .fpa-plus { background: ${GOLD}; color: ${NAVY}; }
        .fpa-btn:focus-visible { outline: 2px solid ${GOLD}; outline-offset: 4px; border-radius: 8px; }
      `}</style>
      {/* Faint campus photo on the right, as in the design */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] md:block"
        style={{ backgroundImage: "url(/images/home-static/mico-frontgate.jpg)", backgroundSize: "cover", backgroundPosition: "center", opacity: 0.07, filter: "grayscale(100%)", maskImage: "linear-gradient(to left, black 30%, transparent)", WebkitMaskImage: "linear-gradient(to left, black 30%, transparent)" }} />
      <div className="relative mx-auto max-w-[1500px]">
        <div className="mb-12 max-w-[900px] lg:mb-16">
          <p style={{ ...inter, fontSize: "13px", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: "#C98A06", margin: "0 0 18px", display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ display: "block", width: "32px", height: "2px", background: GOLD }} />
            All Projects
          </p>
          <h2 className="text-[clamp(30px,3vw,44px)] font-bold leading-[1.1] tracking-[-0.04em] text-[#0B1B36]" style={inter}>
            Foundation Projects
          </h2>
          <p className="mt-5 max-w-[720px] text-[17px] leading-[1.7] text-[#6F7181] sm:text-[19px]" style={inter}>
            Explore the educational, restoration, and community-centered initiatives helping shape the future of The Mico Foundation.
          </p>
        </div>
        <div className="border-t border-[#0B1B36]/10">
          {projects.map((project) => (
            <AccordionItem
              key={project.id}
              project={project}
              isOpen={openId === project.id}
              onToggle={() => toggleItem(project.id)}
              showImage={hoveredId ? hoveredId === project.id : openId === project.id}
              onHover={() => setHoveredId(project.id)}
              onLeave={() => setHoveredId(null)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
