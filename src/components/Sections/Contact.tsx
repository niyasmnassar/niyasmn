"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { ACCENT, Reveal, tint } from "../Ui/Reveal";
import AshReveal from "../Ui/AshReveal";

// Shown on the page and used as the fallback if sending fails. Messages are delivered by /api/contact.
const EMAIL = "niyasmn786@gmail.com";

const LINKS = [
  { label: "LinkedIn", value: "linkedin.com/in/niyasmnassar", href: "https://linkedin.com/in/niyasmnassar" },
  { label: "GitHub", value: "github.com/niyasmnassar", href: "https://github.com/niyasmnassar" },
  { label: "Portfolio", value: "niyasmn.netlify.app", href: "https://niyasmn.netlify.app" },
];

const TOPICS = ["Full-time role", "Freelance project", "Just saying hello"];

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", topic: TOPICS[0], message: "", company: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [serverMessage, setServerMessage] = useState("");

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: "" }));
    if (status !== "idle") setStatus("idle");
    if (serverMessage) setServerMessage("");
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (form.message.trim().length < 10) next.message = "Write at least a sentence so I know how to help.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setStatus("sending");
    setServerMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };

      if (!res.ok) {
        throw new Error(data.error ?? "Failed to send message.");
      }

      setStatus("sent");
      setServerMessage(data.message ?? "Thanks, your message is on its way.");
      setForm({ name: "", email: "", topic: TOPICS[0], message: "", company: "" });
    } catch (error) {
      setStatus("error");
      setServerMessage(error instanceof Error ? error.message : "Something went wrong and the message was not sent.");
    }
  };

  const field =
    "w-full text-[15px] rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none transition-colors focus:border-white/40 focus-visible:ring-2 focus-visible:ring-white/30";

  return (
    <section id="contact" className="text-[15px] relative overflow-hidden bg-slate-950/75 text-slate-100 py-24 md:py-32 border-t border-white/5 scroll-mt-24">
      {/* soft glow in the theme colour */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(ellipse 55% 60% at 85% 100%, ${tint(16)} 0%, transparent 70%)` }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-14">
          {/* Left */}
          <div className="lg:col-span-6">
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-[13px] text-slate-300">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:animate-none" style={{ background: ACCENT }} />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: ACCENT }} />
                </span>
                Open to new roles and freelance projects
              </p>
              </Reveal>
            <AshReveal
              as="h2"
              by="char"
              text="Have something to build? Let’s talk."
              className="mt-6 text-[40px] font-black tracking-tight leading-[1.1]"
            />
            <AshReveal
              delay={200}
              text="Tell me what you’re working on and where you’re stuck. I reply to every message, usually within a day."
              className="mt-6 text-[15px] text-slate-300 max-w-xl leading-relaxed"
            />

            <ul className="mt-10 divide-y divide-white/10 border-y border-white/10 max-w-xl">
              <li className="flex items-baseline justify-between gap-6 py-4">
                <span className="text-slate-400">Email</span>
                <a href={`mailto:${EMAIL}`} className="font-semibold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
                  {EMAIL}
                </a>
              </li>
              {LINKS.map((l) => (
                <li key={l.label} className="flex items-baseline justify-between gap-6 py-4">
                  <span className="text-slate-400">{l.label}</span>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  >
                    {l.value}
                  </a>
                </li>
              ))}
              <li className="flex items-baseline justify-between gap-6 py-4">
                <span className="text-slate-400">Based in</span>
                <span className="font-semibold">Trivandrum, Kerala, India</span>
              </li>
            </ul>
          </div>

          {/* Form */}
          <div className="lg:col-span-6">
            <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8 space-y-5">
              {/* Honeypot: hidden from people, bots fill it in */}
              <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                <label htmlFor="company">Company</label>
                <input id="company" name="company" tabIndex={-1} autoComplete="off" value={form.company} onChange={onChange} />
              </div>

              <fieldset>
                <legend className="text-[13px] text-slate-400">What is this about?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {TOPICS.map((t) => {
                    const active = form.topic === t;
                    return (
                      <button
                        type="button"
                        key={t}
                        aria-pressed={active}
                        onClick={() => setForm((f) => ({ ...f, topic: t }))}
                        className="rounded-full border px-4 py-2 text-[13px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        style={active ? { background: ACCENT, color: "#020617", borderColor: "transparent" } : { borderColor: "rgba(255,255,255,0.15)", color: "#cbd5e1" }}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="name" className="text-[13px] text-slate-400">Your name</label>
                <input id="name" name="name" value={form.name} onChange={onChange} autoComplete="name" className={`${field} mt-2`} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined} />
                {errors.name && <p id="name-err" className="mt-1.5 text-[13px] text-red-400">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="email" className="text-[13px] text-slate-400">Your email</label>
                <input id="email" name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" className={`${field} mt-2`} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined} />
                {errors.email && <p id="email-err" className="mt-1.5 text-[13px] text-red-400">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="message" className="text-[13px] text-slate-400">Message</label>
                <textarea id="message" name="message" rows={5} value={form.message} onChange={onChange} placeholder="What are you building, and what do you need?" className={`${field} mt-2 resize-y`} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-err" : undefined} />
                {errors.message && <p id="message-err" className="mt-1.5 text-[13px] text-red-400">{errors.message}</p>}
              </div>

              {status !== "idle" && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`rounded-xl border px-3 py-2 text-[13px] ${
                    status === "error"
                      ? "border-red-500/40 bg-red-500/10 text-red-200"
                      : "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                  }`}
                >
                  {status === "sending" ? "Sending your message..." : serverMessage}
                  {status === "error" && (
                    <>
                      {serverMessage && !serverMessage.toLowerCase().includes("gmail") ? " Please write to " : ""}
                      {(!serverMessage || !serverMessage.toLowerCase().includes("gmail")) && (
                        <a href={`mailto:${EMAIL}`} className="underline underline-offset-2">{EMAIL}</a>
                      )}
                    </>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full rounded-full px-6 py-3.5 text-[14px] font-semibold text-slate-950 transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                style={{ background: ACCENT }}
              >
                {status === "sending" ? "Sending..." : "Send message"}
              </button>

              <p className="text-[13px] text-slate-400">
                Your message goes straight to my inbox.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}