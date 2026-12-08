"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Users, BadgeCheck, CheckCircle2, ChevronDown } from "lucide-react";
import { client, urlFor, queries } from "@/sanity/lib/sanity";

const DEFAULTS = {
  title: "Join The Mico Community",
  tagline: "Connect • Support • Transform",
  introPoints: [
    "Join the Mico Community to stay connected with The Mico Foundation, receive updates, and support the work of the Foundation. Anyone can join!",
    "Past students and alumni can let us know how they are connected to Mico so we can keep them informed about reunions, events, and ways to give back.",
  ],
  memberTypes: ["Past Student", "Alumni", "Other"],
  buttonText: "Join the Community",
  successMessage: "Welcome to the Mico Community! We will keep you updated on news, events and ways to get involved.",
  bgUrl: "/images/home-static/mico-frontgate.jpg",
};

const POINT_ICONS = [Mail, BadgeCheck];
const EMPTY = { firstName: "", lastName: "", email: "", phone: "", memberType: "", website: "" };

export default function JoinCommunity() {
  const [c, setC] = useState(DEFAULTS);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | done
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    client.fetch(queries.communityPage)
      .then((d) => {
        if (!d) return;
        const points = (d.introPoints || []).filter((p) => p?.trim());
        const types = (d.memberTypes || []).filter((t) => t?.trim());
        setC({
          title: d.title || DEFAULTS.title,
          tagline: d.tagline || DEFAULTS.tagline,
          introPoints: points.length ? points : DEFAULTS.introPoints,
          memberTypes: types.length ? types : DEFAULTS.memberTypes,
          buttonText: d.buttonText || DEFAULTS.buttonText,
          successMessage: d.successMessage || DEFAULTS.successMessage,
          bgUrl: d.backgroundImage?.asset ? urlFor(d.backgroundImage).width(2400).url() : DEFAULTS.bgUrl,
        });
      })
      .catch(() => {});
  }, []);

  const update = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "Required";
    if (!form.lastName.trim()) e.lastName = "Required";
    if (!form.email.trim()) e.email = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = "Enter a valid email";
    if (!form.phone.trim()) e.phone = "Required";
    if (!form.memberType) e.memberType = "Please choose one";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setSubmitError("");
    if (!validate()) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setStatus("done");
      setForm(EMPTY);
    } catch (err) {
      setSubmitError(err.message);
      setStatus("idle");
    }
  };

  return (
    <section className="jc-root" style={{ backgroundImage: `url('${c.bgUrl}')` }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Manrope:wght@400;500;600;700;800&display=swap');
        .jc-root { position:relative; min-height: calc(100dvh - 96px); background-size:cover; background-position:center; display:flex; align-items:center; justify-content:center; padding: clamp(32px,5vw,64px) 16px; }
        .jc-root::before { content:''; position:absolute; inset:0; background: linear-gradient(180deg, rgba(4,6,23,.25), rgba(4,6,23,.45)); }
        .jc-card { position:relative; width:100%; max-width:640px; background:#FFFDF9; border-radius:22px; padding: clamp(28px,4vw,44px) clamp(22px,4vw,48px); box-shadow: 0 30px 80px rgba(4,6,23,.35); font-family:'Manrope',sans-serif; color:#040617; }
        .jc-card::after { content:''; position:absolute; inset:6px; border:1px solid rgba(243,175,25,.55); border-radius:17px; pointer-events:none; }
        .jc-title { font-family:'Cormorant Garamond',serif; font-weight:700; font-size: clamp(32px,4.2vw,46px); line-height:1.05; text-align:center; margin:0; color:#040617; }
        .jc-tag { text-align:center; margin:10px 0 0; font-size:14px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:#B8860B; }
        .jc-orn { display:flex; align-items:center; justify-content:center; gap:14px; margin:12px 0 22px; color:#f3af19; }
        .jc-orn::before, .jc-orn::after { content:''; width:80px; height:1px; background:linear-gradient(90deg, transparent, #f3af19); }
        .jc-orn::after { background:linear-gradient(90deg, #f3af19, transparent); }
        .jc-points { border:1px solid rgba(4,6,23,.1); border-radius:14px; background:#fff; padding:6px 18px; }
        .jc-point { display:flex; gap:14px; align-items:flex-start; padding:14px 0; }
        .jc-point + .jc-point { border-top:1px solid rgba(243,175,25,.5); }
        .jc-ic { flex:0 0 auto; width:44px; height:44px; border-radius:50%; background:#040617; color:#FFD900; display:flex; align-items:center; justify-content:center; box-shadow: inset 0 0 0 2px #f3af19; }
        .jc-point p { margin:0; font-size:15px; line-height:1.6; color:#3A3D4A; }
        .jc-form { margin-top:22px; display:grid; grid-template-columns:1fr 1fr; gap:14px; }
        .jc-full { grid-column: 1 / -1; }
        .jc-field label { display:block; font-size:13px; font-weight:600; color:#040617; margin:0 0 6px; }
        .jc-input { width:100%; height:50px; border:1px solid rgba(4,6,23,.18); border-radius:10px; background:#FFFDF9; padding:0 14px; font-size:15px; color:#040617; outline:none; font-family:inherit; transition:border-color .15s, box-shadow .15s; }
        .jc-input:focus { border-color:#f3af19; box-shadow:0 0 0 3px rgba(243,175,25,.18); }
        .jc-input.err { border-color:#EF4444; }
        .jc-select-wrap { position:relative; }
        .jc-select-wrap select { appearance:none; -webkit-appearance:none; padding-right:40px; cursor:pointer; }
        .jc-select-wrap svg { position:absolute; right:14px; top:50%; transform:translateY(-50%); pointer-events:none; color:#6F7181; }
        .jc-errtxt { display:block; margin-top:4px; font-size:12px; color:#EF4444; }
        .jc-btn { margin-top:6px; height:56px; border:0; border-radius:14px; background:linear-gradient(180deg,#FFD54A 0%,#f3af19 100%); color:#141210; font-size:16px; font-weight:800; cursor:pointer; box-shadow:0 12px 30px rgba(243,175,25,.32); transition:transform .15s; font-family:inherit; }
        .jc-btn:hover { transform:translateY(-1px); }
        .jc-btn:disabled { opacity:.7; cursor:not-allowed; transform:none; }
        .jc-hp { position:absolute; left:-9999px; width:1px; height:1px; overflow:hidden; }
        .jc-foot { margin:22px 0 0; text-align:center; font-size:12px; color:#8A8C99; }
        .jc-done { text-align:center; padding:18px 0 6px; }
        .jc-done h3 { font-family:'Cormorant Garamond',serif; font-size:30px; margin:12px 0 8px; }
        .jc-done p { margin:0 auto; max-width:440px; color:#4A4C5A; line-height:1.65; }
        @media (max-width: 560px) { .jc-form { grid-template-columns:1fr; } }
      `}</style>

      <motion.div className="jc-card" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
        <h1 className="jc-title">{c.title}</h1>
        <p className="jc-tag">{c.tagline}</p>
        <div className="jc-orn"><Users size={22} /></div>

        <AnimatePresence mode="wait">
          {status === "done" ? (
            <motion.div key="done" className="jc-done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
              <CheckCircle2 size={56} color="#f3af19" style={{ margin: "0 auto" }} />
              <h3>Thank you for joining!</h3>
              <p>{c.successMessage}</p>
            </motion.div>
          ) : (
            <motion.div key="form" initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="jc-points">
                {c.introPoints.map((p, i) => {
                  const Icon = POINT_ICONS[i % POINT_ICONS.length];
                  return (
                    <div className="jc-point" key={i}>
                      <span className="jc-ic"><Icon size={20} /></span>
                      <p>{p}</p>
                    </div>
                  );
                })}
              </div>

              <form className="jc-form" onSubmit={submit} noValidate>
                <div className="jc-field">
                  <label htmlFor="jc-first">First name</label>
                  <input id="jc-first" className={`jc-input${errors.firstName ? " err" : ""}`} value={form.firstName} onChange={update("firstName")} autoComplete="given-name" placeholder="First name" />
                  {errors.firstName && <span className="jc-errtxt">{errors.firstName}</span>}
                </div>
                <div className="jc-field">
                  <label htmlFor="jc-last">Last name</label>
                  <input id="jc-last" className={`jc-input${errors.lastName ? " err" : ""}`} value={form.lastName} onChange={update("lastName")} autoComplete="family-name" placeholder="Last name" />
                  {errors.lastName && <span className="jc-errtxt">{errors.lastName}</span>}
                </div>
                <div className="jc-field jc-full">
                  <label htmlFor="jc-email">Email</label>
                  <input id="jc-email" type="email" className={`jc-input${errors.email ? " err" : ""}`} value={form.email} onChange={update("email")} autoComplete="email" placeholder="youremail@mail.com" />
                  {errors.email && <span className="jc-errtxt">{errors.email}</span>}
                </div>
                <div className="jc-field">
                  <label htmlFor="jc-phone">Phone number</label>
                  <input id="jc-phone" type="tel" className={`jc-input${errors.phone ? " err" : ""}`} value={form.phone} onChange={update("phone")} autoComplete="tel" placeholder="+1 (876) 000-0000" />
                  {errors.phone && <span className="jc-errtxt">{errors.phone}</span>}
                </div>
                <div className="jc-field">
                  <label htmlFor="jc-type">I am a…</label>
                  <div className="jc-select-wrap">
                    <select id="jc-type" className={`jc-input${errors.memberType ? " err" : ""}`} value={form.memberType} onChange={update("memberType")} style={{ color: form.memberType ? "#040617" : "#9CA3AF" }}>
                      <option value="" disabled>Select one…</option>
                      {c.memberTypes.map((t) => <option key={t} value={t} style={{ color: "#040617" }}>{t}</option>)}
                    </select>
                    <ChevronDown size={18} />
                  </div>
                  {errors.memberType && <span className="jc-errtxt">{errors.memberType}</span>}
                </div>
                <div className="jc-hp" aria-hidden="true">
                  <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={update("website")} /></label>
                </div>
                {submitError && <p className="jc-errtxt jc-full" style={{ fontSize: 14 }}>{submitError}</p>}
                <button type="submit" className="jc-btn jc-full" disabled={status === "sending"}>
                  {status === "sending" ? "Submitting…" : c.buttonText}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="jc-foot">The Mico Foundation · Supporting The Mico University College since 1981</p>
      </motion.div>
    </section>
  );
}
