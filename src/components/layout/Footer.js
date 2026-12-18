"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import useSiteEmail from "@/lib/useSiteEmail";

const imgLogo = "/images/home/mico-logo-footer.png";

const badges = [
  { img: "/images/home-static/comodo_secure.png", alt: "Comodo Secure" },
  { img: "/images/home-static/visa.png", alt: "Visa" },
  { img: "/images/home-static/mastercard.png", alt: "Mastercard" },
  { img: "/images/home-static/keycard.png", alt: "KeyCard" },
  { img: "/images/home-static/3dsecure.png", alt: "3D Secure" },
  { img: "/images/home-static/powertranz-logo-gray.png", alt: "Powered by PowerTranz" },
];

const socials = [
  // Only Facebook has a real profile so far. The others are shown greyed out
  // and unclickable until the Foundation supplies their links; to turn one on,
  // replace its null href with the profile URL.
  { name: "X (Twitter)", img: "/images/home-static/twitter.svg",  href: null },
  { name: "Facebook",    img: "/images/home-static/facebook.svg", href: "https://www.facebook.com/themicofoundation" },
  { name: "YouTube",     img: "/images/home-static/youtube.svg",  href: null },
  { name: "Instagram",   img: "/images/home-static/ins.svg",      href: null },
  { name: "LinkedIn",    img: "/images/home-static/in.svg",       href: null },
];

const inter = { fontFamily: "'Manrope', sans-serif" };
const GOLD = "#F3AF19";

// Small line icons for the contact list (gold on a gold-tinted circle).
const icons = {
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />,
  mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></>,
  pin: <><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></>,
  clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
};

function ContactIcon({ name }) {
  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#F3AF19]/40 bg-[#F3AF19]/10">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {icons[name]}
      </svg>
    </div>
  );
}

const exploreLinks = [
  { label: "Home",            href: "/" },
  { label: "About Us",        href: "/about" },
  { label: "Endowments",      href: "/endowments" },
  { label: "Projects",        href: "/projects" },
  { label: "Donate",          href: "/donate" },
  { label: "History",         href: "/history" },
  { label: "Messages",        href: "/messages" },
  { label: "Team",            href: "/team" },
  { label: "Trustees",        href: "/trustees" },
  { label: "Work With Us",    href: "/workwithus" },
  { label: "Resource Center", href: "/resourcecenter" },
];

const legalLinks = [
  { label: "Privacy Policy",    href: "/privacy" },
  { label: "Refund Policy",     href: "/refund" },
  { label: "Terms & Conditions",href: "/terms" },
];

function VisitorCounter() {
  const pathname = usePathname();
  const [count, setCount] = useState(null);

  useEffect(() => {
    async function trackAndFetch() {
      try {
        // Only a visit to the home page is counted, once per browser session.
        // Every other page just reads the current number. The API only counts
        // (and only reports a number) on the live production site.
        const isHome = pathname === '/';
        const countIt = isHome && !sessionStorage.getItem('visited');
        if (countIt) sessionStorage.setItem('visited', 'true');
        const res  = await fetch('/api/visit-counter', { method: countIt ? 'POST' : 'GET' });
        const data = await res.json();
        setCount(data.active ? data.count : null);
      } catch {
        // Silently fail
      }
    }
    trackAndFetch();
  }, [pathname]);

  if (count === null) return null;

  return (
    <div style={{
      display:      'flex',
      alignItems:   'center',
      gap:          '10px',
      background:   'rgba(243,175,25,0.07)',
      border:       '1px solid rgba(243,175,25,0.15)',
      borderRadius: '100px',
      padding:      '8px 18px',
    }}>
      <span style={{ position:'relative', display:'flex', alignItems:'center' }}>
        <style>{`
          @keyframes pulse-ring {
            0%   { transform: scale(1);   opacity: 0.8; }
            100% { transform: scale(2.2); opacity: 0;   }
          }
        `}</style>
        <span style={{
          position:     'absolute',
          width:        '8px',
          height:       '8px',
          borderRadius: '50%',
          background:   '#F3AF19',
          opacity:      0.4,
          animation:    'pulse-ring 1.5s ease-out infinite',
        }} />
        <span style={{
          width:        '8px',
          height:       '8px',
          borderRadius: '50%',
          background:   '#F3AF19',
          flexShrink:   0,
          position:     'relative',
        }} />
      </span>
      <span style={{
        ...inter,
        fontSize:      '13px',
        fontWeight:    500,
        color:         'rgba(255,255,255,0.6)',
        letterSpacing: '0.04em',
      }}>
        {count.toLocaleString()} {count === 1 ? 'visitor' : 'visitors'}
      </span>
    </div>
  );
}

export default function Footer() {
  const siteEmail = useSiteEmail();
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="relative overflow-hidden bg-[#0B1B36]">

      {/* TOP BADGES */}
      <div className="bg-white pb-6 pt-10">
        <div className="mx-auto flex max-w-[2000px] flex-wrap items-center justify-center gap-x-8 gap-y-6 px-6 md:gap-x-10 lg:px-10">
          <a
            href="/donate"
            className="inline-flex items-center justify-center gap-3 rounded-full bg-[#F3AF19] px-9 py-4 text-[17px] font-bold text-[#0B1B36] shadow-[0_10px_24px_rgba(243,175,25,0.3)] transition hover:-translate-y-0.5 hover:bg-[#FFC53D]"
            style={inter}
          >
            Donate Now
          </a>
          <span aria-hidden="true" className="hidden h-12 w-px bg-[#0B1B36]/15 md:block" />
          {badges.map((badge, i) => (
            <img
              key={i}
              src={badge.img}
              alt={badge.alt}
              className="h-[38px] w-auto object-contain transition-all duration-300 hover:grayscale-0 hover:opacity-100 md:h-[52px] lg:h-auto"
              style={{ filter:"grayscale(100%)", opacity:0.7 }}
            />
          ))}
        </div>
      </div>

      {/* Gold wave from the white strip into the navy footer */}
      <svg aria-hidden="true" viewBox="0 0 1440 90" preserveAspectRatio="none" className="block h-[44px] w-full bg-white md:h-[70px]">
        <path d="M0 40 C 300 90, 620 0, 940 34 C 1160 58, 1320 70, 1440 38 L1440 90 L0 90 Z" fill="#0B1B36" />
        <path d="M0 40 C 300 90, 620 0, 940 34 C 1160 58, 1320 70, 1440 38" fill="none" stroke={GOLD} strokeWidth="3" />
      </svg>

      {/* MAIN FOOTER */}
      <div className="relative -mt-px overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06]">
          <img src="/images/home-static/mico-frontgate.jpg" alt="" className="h-full w-full object-cover" />
        </div>

        <div className="relative mx-auto max-w-[1450px] px-6 py-20 lg:px-10">
          <div className="grid gap-16 lg:grid-cols-[1.1fr_0.9fr_1fr]">

            {/* ABOUT */}
            <div>
              <h3 className="mb-6 text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#F3AF19]" style={inter}>About</h3>
              <p className="max-w-[520px] text-[18px] leading-[1.8] text-white/75" style={inter}>
                The Mico Foundation supports educational advancement, restoration initiatives,
                scholarships, and community-centered development projects across Jamaica and
                the wider Caribbean.
              </p>
              <div className="mt-10">
                <img src="/images/home-static/legacy.png" alt="The Mico Foundation Legacy" className="w-[180px]" />
              </div>
            </div>

            {/* EXPLORE */}
            <div className="grid grid-cols-2 gap-12">
              <div>
                <h3 className="mb-6 text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#F3AF19]" style={inter}>Explore</h3>
                <div className="space-y-4">
                  {exploreLinks.map(item => (
                    <a key={item.label} href={item.href}
                      className="block text-[18px] text-white/75 no-underline transition hover:text-[#F3AF19]"
                      style={inter}>
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
              <div className="pt-[55px]">
                <div className="space-y-4">
                  {legalLinks.map(item => (
                    <a key={item.label} href={item.href}
                      className="block text-[18px] text-white/75 no-underline transition hover:text-[#F3AF19]"
                      style={inter}>
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* CONTACT */}
            <div>
              <h3 className="mb-6 text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#F3AF19]" style={inter}>Contact</h3>
              <div className="space-y-8">
                <div className="flex gap-5 border-b border-white/10 pb-8">
                  <ContactIcon name="phone" />
                  <div>
                    <p className="mb-2 text-[14px] uppercase tracking-[0.12em] text-white/55" style={inter}>Call Anytime</p>
                    <p className="text-[18px] font-medium text-white" style={inter}>+1-876-984-5005</p>
                    <p className="text-[18px] font-medium text-white" style={inter}>+1-876-618-0141</p>
                    <p className="text-[18px] font-medium text-white" style={inter}>+1-876-907-3656</p>
                  </div>
                </div>
                <div className="flex gap-5 border-b border-white/10 pb-8">
                  <ContactIcon name="mail" />
                  <div>
                    <p className="mb-2 text-[14px] uppercase tracking-[0.12em] text-white/55" style={inter}>Send Email</p>
                    <a href={`mailto:${siteEmail}`} className="text-[18px] font-medium text-white break-all hover:underline" style={inter}>{siteEmail}</a>
                  </div>
                </div>
                <div className="flex gap-5 border-b border-white/10 pb-8">
                  <ContactIcon name="pin" />
                  <div>
                    <p className="mb-2 text-[14px] uppercase tracking-[0.12em] text-white/55" style={inter}>Main Office</p>
                    <p className="text-[18px] font-medium text-white" style={inter}>1A Marescaux Road</p>
                    <p className="text-[18px] font-medium text-white" style={inter}>Kingston, Jamaica</p>
                  </div>
                </div>
                <div className="flex gap-5">
                  <ContactIcon name="clock" />
                  <div>
                    <p className="mb-2 text-[14px] uppercase tracking-[0.12em] text-white/55" style={inter}>Opening Hours</p>
                    <p className="text-[17px] text-white" style={inter}>Monday - Friday: 8:00 am - 4:00 pm</p>
                    <p className="text-[17px] text-white" style={inter}>Saturday, Sunday: Closed</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* LOWER SECTION */}
          <div className="mt-20 flex flex-col gap-10 border-t border-white/10 pt-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center">
              <img src={imgLogo} alt="Mico Foundation" className="h-[72px] w-auto self-start lg:self-auto" />
              <div className="flex items-center gap-4">
                {socials.map((social) => social.href ? (
                  <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer"
                    aria-label={social.name}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 transition hover:scale-[1.08] hover:border-[#F3AF19] hover:bg-[#F3AF19]/15">
                    <img src={social.img} alt="" className="h-5 w-5" />
                  </a>
                ) : (
                  <span key={social.name} role="img" aria-disabled="true"
                    aria-label={`${social.name} coming soon`} title={`${social.name} coming soon`}
                    className="flex h-11 w-11 cursor-not-allowed select-none items-center justify-center rounded-full border border-white/15 bg-white/5 opacity-35">
                    <img src={social.img} alt="" className="h-5 w-5" />
                  </span>
                ))}
              </div>
            </div>

            {/* COPYRIGHT + VISITOR COUNTER */}
            <div className="flex flex-col items-start gap-4 lg:items-end">
              <VisitorCounter />
              <p className="text-[16px] text-white/70" style={inter}>
                &copy; Copyright {new Date().getFullYear()} by The Mico Foundation
              </p>
              <a href="/login" rel="nofollow"
                className="text-[15px] text-white/60 no-underline transition hover:text-[#F3AF19]"
                style={inter}>
                Staff login
              </a>
              <p className="text-[15px] text-white/45" style={inter}>
                Website Designed &amp; Developed by{" "}
                <a href="https://akutonsolutions.com/" target="_blank" rel="noopener noreferrer"
                  className="font-semibold text-[#F3AF19] hover:underline">
                  Akuton Solutions
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SCROLL TO TOP */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 z-[1000] flex h-16 w-16 items-center justify-center rounded-full bg-[#F3AF19] text-[#0B1B36] shadow-[var(--shadow-4)] transition hover:-translate-y-1"
      >
        <span className="text-[26px]">^</span>
      </button>
    </footer>
  );
}