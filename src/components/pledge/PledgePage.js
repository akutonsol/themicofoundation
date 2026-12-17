"use client";

import { useMemo, useState, useEffect, useId } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Banknote, Check, CreditCard, Landmark, Mail, MapPin, Phone, Wallet } from "lucide-react";
import { client } from "@/sanity/lib/sanity";

const inter = { fontFamily: "'Manrope', sans-serif" };

const currencies = ["USD", "JMD", "GBP", "CAD"];
const countries = ["Jamaica", "United States", "Canada", "United Kingdom", "Other"];

const paymentMethods = [
  { id: "bank", label: "Bank Transfer", icon: Landmark },
  { id: "check", label: "Cheque / Check", icon: Banknote },
  { id: "cash", label: "Cash Deposit", icon: Wallet },
  { id: "zelle", label: "Zelle", icon: CreditCard },
  { id: "paypal", label: "PayPal", icon: CreditCard },
];

const staticProject = {
  title: "Buxton College Restoration",
  status: "Active Project",
  location: "Jamaica, Buxton",
  mediaUrl: "",
  description: "Support the restoration of Buxton College, a historic landmark dedicated to education, heritage, and community impact. Your pledge helps preserve this important space for future generations.",
};

function Field({ label, required, placeholder, type = "text", value, onChange, error, autoComplete }) {
  const [focused, setFocused] = useState(false);
  const id = useId();
  return (
    <div>
      <label htmlFor={id} style={{ ...inter, display: "block", marginBottom: 8, fontSize: 15, fontWeight: 600, color: "#040617" }}>
        {label} {required && <span style={{ color: "#E11D48" }}>*</span>}
      </label>
      <input id={id} type={type} placeholder={placeholder} value={value} onChange={onChange} autoComplete={autoComplete}
        aria-required={required ? "true" : undefined} aria-invalid={error ? "true" : undefined}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{ ...inter, width: "100%", height: 54, border: `1px solid ${error ? '#EF4444' : focused ? '#f3af19' : 'rgba(4,6,23,0.07)'}`, borderRadius: 12, background: "#FFFDF9", padding: "0 16px", fontSize: 16, color: "#040617", outline: "none", boxShadow: focused && !error ? "0 0 0 3px rgba(243,175,25,0.15)" : "none", transition: "border-color var(--dur-fast) var(--ease-standard), box-shadow var(--dur-fast) var(--ease-standard)" }} />
      {error && <span style={{ ...inter, fontSize: 13, color: '#EF4444', marginTop: 4, display: 'block' }}>{error}</span>}
    </div>
  );
}

function InfoBox({ title, items }) {
  return (
    <motion.div key={title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}
      style={{ background: "#FDF3DC", border: "1px solid rgba(243,175,25,0.45)", borderRadius: 18, padding: 24 }}>
      <h3 style={{ ...inter, fontSize: 20, fontWeight: 700, color: "#040617", margin: "0 0 18px" }}>{title}</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {items.map((item, i) => (
          <p key={i} style={{ ...inter, display: "flex", gap: 10, fontSize: 16, lineHeight: 1.45, color: "#040617", margin: 0 }}>
            <Check size={18} color="#040617" style={{ marginTop: 2, flexShrink: 0 }} />
            {item}
          </p>
        ))}
      </div>
    </motion.div>
  );
}

function BankingDetails({ country, method }) {
  const isJamaica = country === "Jamaica";
  if (method === "paypal") return <InfoBox title="PayPal Details" items={["PayPal Email: my.foundation@mucfa.org", "Please include your full name and project name in the note."]} />;
  if (method === "zelle") return <InfoBox title="Zelle Details" items={["Zelle Email: my.foundation@mucfa.org", "For US residents only.", "Please include your full name and project name in the memo."]} />;
  if (method === "cash") return isJamaica
    ? <InfoBox title="Cash Deposit Details" items={["Deposit to: Mico Heritage Enterprise, BNS New Kingston", "Account #: 10006017", "Transit #: 50575", "Please keep your deposit receipt for confirmation."]} />
    : <InfoBox title="Cash Deposit Details" items={["For international donors, please contact MUCFA before making a cash deposit.", "Email: my.foundation@mucfa.org", "Phone: 678-294-9934"]} />;
  if (isJamaica) return <InfoBox title="Banking Details" items={["Mico Heritage Enterprise, BNS New Kingston", "ACCOUNT # 10006017", "Swift Code: NOSCJMNK", "TRANSIT # 50575", "You may also send Checks to The Mico Foundation, 1A Marescaux Road, Kingston 5."]} />;
  return <InfoBox title="MUCFA Banking Details" items={["Registered Office: 2717 Nettle Lane, Buford GA 30519", "Email Address: my.foundation@mucfa.org", "Phone Number: 678-294-9934", "Bank Name: Chase", "Account Number: 933309911", "Zelle, US residents: my.foundation@mucfa.org"]} />;
}

export default function PledgePage() {
  const [projects, setProjects] = useState([staticProject]);
  const [projIdx, setProjIdx] = useState(0);
  const [projectLoading, setProjectLoading] = useState(false);
  const project = projects[projIdx] || staticProject;
  const [currency, setCurrency] = useState("USD");
  const [amount, setAmount] = useState("100.00");
  const [country, setCountry] = useState("Jamaica");
  const [method, setMethod] = useState("bank");
  const [commitment, setCommitment] = useState("30 Days");
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    async function fetchPledgeProjects() {
      try {
        // All active projects — the visitor can pledge toward any of them.
        const data = await client.fetch(
          `*[_type == "project" && status == "active" && approved == true] | order(order asc){
            title, "slug": slug.current, label, status,
            location, description, pledgeDescription,
            "image": image.asset->url
          }`
        );
        if (data?.length) {
          const mapped = data.map(p => ({
            title: p.title,
            slug: p.slug,
            status: p.label || 'Active Project',
            location: p.location || '',
            mediaUrl: p.image || staticProject.mediaUrl,
            // Custom pledge-form description takes priority over the default project description.
            description: p.pledgeDescription || p.description || staticProject.description,
          }));
          setProjects(mapped);
          // Preselect the project passed via ?project=<slug> (e.g. from a "Pledge Now" button).
          const wanted = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('project') : null;
          if (wanted) {
            const idx = mapped.findIndex(p => p.slug === wanted);
            if (idx >= 0) setProjIdx(idx);
          }
        }
      } catch (error) {
        console.error('Error fetching pledge projects:', error);
      } finally {
        setProjectLoading(false);
      }
    }
    fetchPledgeProjects();
  }, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const formattedAmount = useMemo(() => {
    const clean = Number(amount || 0);
    return `${currency} ${clean.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }, [amount, currency]);

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'Required';
    if (!form.email.trim()) e.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.phone.trim()) e.phone = 'Required';
    if (!amount || parseFloat(amount) <= 0) e.amount = 'Enter a valid amount';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/pledge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, amount: parseFloat(amount), currency, country, paymentMethod: method, commitment, projectTitle: project.title }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit');
      setSubmitted(true);
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ background: "#FAF9F6" }}>
      <section className="pledge-section" style={{ width: "100%" }}>
        <div style={{ width: "100%", maxWidth: "100%", margin: "0 auto", display: "grid", gridTemplateColumns: "0.85fr 1.15fr", gap: 48, alignItems: "start" }} className="pledge-grid">

          {/* LEFT — Project Overview */}
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} style={{ position: "sticky", top: 30 }}>
            <>
              <p style={{ ...inter, fontSize: 20, fontWeight: 600, color: "#F3AF19", margin: "0 0 12px" }}>{project.status}</p>
              <h1 style={{ ...inter, fontSize: "clamp(34px, 4.2vw, 56px)", fontWeight: 700, lineHeight: 1.05, letterSpacing: "-0.03em", color: "#040617", margin: 0 }}>
                {project.title}
              </h1>
              <p style={{ ...inter, marginTop: 28, fontSize: 22, lineHeight: 1.5, color: "#6F7181", maxWidth: 620 }}>{project.description}</p>
              {project.location && (
                <div style={{ marginTop: 30, display: "flex", gap: 10, alignItems: "center", color: "#6F7181", fontSize: 18, ...inter }}>
                  <MapPin size={20} color="#040617" />
                  {project.location}
                </div>
              )}
              <div style={{ marginTop: 34, height: 420, borderRadius: 28, overflow: "hidden", background: "#0B1B36" }}>
                {project.mediaUrl ? <img src={project.mediaUrl} alt={project.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
              </div>
            </>
          </motion.div>

          {/* RIGHT — Form */}
          <motion.form onSubmit={handleSubmit} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.1 }}
            className="pledge-card" style={{ background: "#FFFFFF", border: "1px solid rgba(4,6,23,0.07)", borderRadius: 30, boxShadow: "var(--shadow-3)" }}>

            <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
              <img src="/images/home/the_mico_foundation.png" alt="The Mico Foundation" style={{ height: 64, width: "auto" }} />
            </div>

            <h2 style={{ ...inter, fontSize: "clamp(30px, 3vw, 44px)", fontWeight: 700, letterSpacing: "-0.05em", color: "#040617", margin: "0 0 8px" }}>Pledge Form</h2>
            <p style={{ ...inter, fontSize: 17, color: "#6F7181", margin: "0 0 30px" }}>Choose your pledge amount, donation method, and banking location.</p>

            {submitted ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, padding: '48px 0', textAlign: 'center' }}>
                <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#5EDA71', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17L4 12" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                <h3 style={{ ...inter, fontSize: 32, fontWeight: 700, color: '#040617', margin: 0 }}>Pledge Submitted!</h3>
                <p style={{ ...inter, fontSize: 18, color: '#6F7181', margin: 0, maxWidth: 400 }}>
                  Thank you for pledging <strong style={{ color: '#040617' }}>{formattedAmount}</strong> to {project.title}. Our team will be in touch shortly.
                </p>
              </motion.div>
            ) : (
              <>
                <div>
                  <p id="pledge-currency-label" style={{ ...inter, color: "#0B1B36", fontSize: 15, fontWeight: 700, margin: "0 0 12px" }}>Choose currency type</p>
                  <div role="group" aria-labelledby="pledge-currency-label" style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                    {currencies.map(item => (
                      <button key={item} type="button" aria-pressed={currency === item}
                        onClick={() => {
                          // A figure in one currency means something very different in another, so the donor enters it again
                          if (item !== currency) { setAmount(""); setErrors(prev => ({ ...prev, amount: "" })); }
                          setCurrency(item);
                        }}
                        style={{ ...inter, height: 42, padding: "0 18px", borderRadius: 999, border: "1px solid #E5E6EB", background: currency === item ? "#0B1B36" : "#F3F4F6", color: currency === item ? "#FFFFFF" : "#040617", fontWeight: 700, cursor: "pointer" }}>
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                {projects.length > 1 && (
                  <div style={{ marginTop: 28 }}>
                    <label htmlFor="pledge-project" style={{ ...inter, display: "block", marginBottom: 12, fontSize: 24, fontWeight: 800, lineHeight: 1.25, letterSpacing: "-0.01em", color: "#040617" }}>Select a project to support: <span style={{ color: "#E11D48" }}>*</span></label>
                    <select id="pledge-project" value={projIdx} onChange={e => setProjIdx(Number(e.target.value))}
                      style={{ ...inter, width: "100%", height: 60, borderRadius: 12, border: "2px solid #F3AF19", background: "#FFFDF9", padding: "0 16px", fontSize: 18, fontWeight: 600, color: "#040617", outline: "none", cursor: "pointer" }}>
                      {projects.map((p, i) => <option key={i} value={i}>{p.title}</option>)}
                    </select>
                  </div>
                )}

                <div style={{ marginTop: 28 }}>
                  <label htmlFor="pledge-amount" style={{ ...inter, display: "block", marginBottom: 12, fontSize: 24, fontWeight: 800, lineHeight: 1.25, letterSpacing: "-0.01em", color: "#040617" }}>Make your pledge or donation by entering an Amount</label>
                  <div style={{ display: "flex", alignItems: "center", border: `2px solid ${errors.amount ? '#EF4444' : '#F3AF19'}`, borderRadius: 14, overflow: "hidden", background: "#FFFDF9" }}>
                    <span style={{ ...inter, padding: "0 18px", fontSize: 22, fontWeight: 800, color: "#040617", borderRight: "1px solid #E5E6EB" }}>{currency}</span>
                    <input id="pledge-amount" type="number" inputMode="decimal" min="0" step="0.01" placeholder="Enter amount" aria-required="true" aria-invalid={errors.amount ? "true" : undefined} value={amount} onChange={e => { setAmount(e.target.value); setErrors(prev => ({ ...prev, amount: '' })) }}
                      style={{ ...inter, width: "100%", height: 64, border: "none", outline: "none", background: "transparent", padding: "0 18px", fontSize: 28, fontWeight: 800, color: "#040617" }} />
                  </div>
                  {errors.amount && <span style={{ ...inter, fontSize: 13, color: '#EF4444', marginTop: 4, display: 'block' }}>{errors.amount}</span>}
                  <p style={{ ...inter, marginTop: 10, fontSize: 18, color: "#6F7181" }}>
                    Amount pledged: <span style={{ color: "#040617", fontWeight: 800 }}>{formattedAmount}</span>
                  </p>
                </div>

                <div style={{ marginTop: 42 }}>
                  <h3 style={{ ...inter, fontSize: 24, fontWeight: 800, color: "#040617", margin: "0 0 8px", textTransform: "uppercase" }}>Personal Info</h3>
                  <p style={{ ...inter, fontSize: 16, color: "#6F7181", margin: "0 0 26px" }}>Complete and submit the form below to reflect your donation or pledge.</p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
                    <Field label="First Name:" required autoComplete="given-name" placeholder="First Name" value={form.firstName} onChange={update('firstName')} error={errors.firstName} />
                    <Field label="Last Name:" autoComplete="family-name" placeholder="Last Name" value={form.lastName} onChange={update('lastName')} />
                    <Field label="Email Address:" required autoComplete="email" placeholder="Email Address" type="email" value={form.email} onChange={update('email')} error={errors.email} />
                    <Field label="Donor Phone Number:" required autoComplete="tel" placeholder="Phone Number" type="tel" value={form.phone} onChange={update('phone')} error={errors.phone} />
                  </div>
                </div>

                <div style={{ marginTop: 26, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
                  <div>
                    <label htmlFor="pledge-country" style={{ ...inter, display: "block", marginBottom: 8, fontSize: 15, fontWeight: 700, color: "#040617" }}>Select your country and follow the banking instructions:{"\u00a0"}<span style={{ color: "#E11D48" }}>*</span></label>
                    <select id="pledge-country" value={country} onChange={e => setCountry(e.target.value)}
                      style={{ ...inter, width: "100%", height: 54, border: "none", borderRadius: 12, background: "#F3AF19", padding: "0 16px", fontSize: 16, fontWeight: 700, color: "#040617", outline: "none" }}>
                      {countries.map(item => <option key={item}>{item}</option>)}
                    </select>
                  </div>
                  <div>
                    <p id="pledge-commitment-label" style={{ ...inter, display: "block", marginBottom: 14, fontSize: 15, fontWeight: 700, color: "#040617" }}>I will fulfil this commitment within</p>
                    <div role="group" aria-labelledby="pledge-commitment-label" style={{ display: "flex", gap: 14 }}>
                      {["30 Days", "60 Days"].map(item => (
                        <button key={item} type="button" aria-pressed={commitment === item} onClick={() => setCommitment(item)}
                          style={{ ...inter, height: 42, padding: "0 16px", borderRadius: 999, border: "1px solid #E5E6EB", background: commitment === item ? "#0B1B36" : "#F3F4F6", color: commitment === item ? "#FFFFFF" : "#040617", fontWeight: 700, cursor: "pointer" }}>
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 34 }}>
                  <h3 id="pledge-method-label" style={{ ...inter, fontSize: 20, fontWeight: 800, color: "#040617", margin: "0 0 16px" }}>Choose Payment Method</h3>
                  <div className="pledge-methods" role="group" aria-labelledby="pledge-method-label" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(92px, 1fr))", gap: 12 }}>
                    {paymentMethods.map(item => {
                      const Icon = item.icon;
                      const active = method === item.id;
                      return (
                        <button key={item.id} type="button" aria-pressed={active} onClick={() => setMethod(item.id)}
                          style={{ ...inter, minHeight: 96, border: `1px solid ${active ? "#F3AF19" : "rgba(4,6,23,0.07)"}`, borderRadius: 16, background: active ? "#FDF3DC" : "#FFFDF9", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, cursor: "pointer", color: "#040617", fontWeight: 700, textAlign: "center", boxShadow: active ? "none" : "var(--shadow-2)", transition: "border-color var(--dur-base) var(--ease-standard), box-shadow var(--dur-base) var(--ease-standard)" }}>
                          <Icon size={26} aria-hidden="true" />
                          <span style={{ fontSize: 12 }}>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pledge-summary" style={{ marginTop: 34, display: "grid", gridTemplateColumns: "0.85fr 1.15fr", gap: 24, alignItems: "start" }}>
                  <div>
                    <p style={{ ...inter, fontSize: 15, fontWeight: 800, color: "#040617", margin: "0 0 10px" }}>Amount Pledged</p>
                    <p style={{ ...inter, fontSize: 36, fontWeight: 800, color: "#040617", margin: 0 }}>{formattedAmount}</p>
                    <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
                      <p style={{ ...inter, display: "flex", gap: 10, margin: 0, color: "#6F7181" }}><Mail size={18} color="#040617" />Confirmation will be sent by email.</p>
                      <p style={{ ...inter, display: "flex", gap: 10, margin: 0, color: "#6F7181" }}><Phone size={18} color="#040617" />Our team will contact you for follow-up.</p>
                    </div>
                  </div>
                  <BankingDetails country={country} method={method} />
                </div>

                {errors.submit && <p style={{ ...inter, fontSize: 14, color: '#EF4444', marginTop: 16 }}>{errors.submit}</p>}

                <div style={{ marginTop: 42, display: "flex", justifyContent: "center" }}>
                  <button type="submit" disabled={loading}
                    style={{ ...inter, height: 58, border: "none", borderRadius: 16, background: loading ? '#E5E6EB' : "#F3AF19", padding: "0 42px", display: "inline-flex", alignItems: "center", gap: 12, fontSize: 18, fontWeight: 800, color: "#040617", cursor: loading ? 'not-allowed' : "pointer", opacity: loading ? 0.7 : 1 }}>
                    {loading ? 'Submitting...' : 'Submit Pledge'}
                    <ArrowRight size={22} />
                  </button>
                </div>

                <p style={{ ...inter, marginTop: 22, fontSize: 15, fontWeight: 700, color: "#040617", textAlign: "center", lineHeight: 1.5 }}>
                  All contributions are tax deductible in accordance with the applicable laws.
                </p>
              </>
            )}
          </motion.form>
        </div>
      </section>

      <style>{`
        .pledge-section { padding: 64px 72px 96px; }
        .pledge-card { padding: 38px; }
        .pledge-grid > * { min-width: 0; }
        @media (max-width: 1100px) {
          .pledge-section { padding: 48px 40px 80px; }
          .pledge-grid { grid-template-columns: 1fr !important; }
          .pledge-grid > div:first-child { position: relative !important; top: auto !important; }
        }
        @media (max-width: 640px) {
          .pledge-section { padding: 32px 20px 64px; }
          .pledge-card { padding: 24px 20px; border-radius: 22px !important; }
          .pledge-summary { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 480px) {
          .pledge-methods { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .pledge-methods > :last-child:nth-child(odd) { grid-column: 1 / -1; }
        }
      `}</style>
    </main>
  );
}