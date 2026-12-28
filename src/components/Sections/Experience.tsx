"use client";

import { useEffect, useRef, useState } from "react";
import { ACCENT, Reveal, tint, usePrefersReducedMotion } from "../Ui/Reveal";
import AshReveal from "../Ui/AshReveal";

// Newest first. Edit the text, add company names and dates from your CV.
const STAGES = [
{
  role: "Full Stack Developer",
  years: 1,
  note: "Now",
  summary: "Shipping end-to-end web applications from custom backend APIs and databases to automated deployments.",
  points: [
    "Built and shipped 10+ full-stack applications using Node.js, Express.js, MongoDB, Mongoose, and RESTful APIs",
    "Integrated Firebase, Headless CMS platforms, and custom admin dashboards for dynamic content management",
    "Configured CI/CD pipelines and modern deployment workflows for production web apps",
  ],
  stack: ["Node.js", "Express.js", "MongoDB", "Mongoose", "Firebase", "CI/CD"],
},
  {
    role: "Frontend React Developer",
    years: 4,
    note: "",
    summary: "Building production React applications and the motion layer on top of them.",
    points: [
      "React.js, TypeScript and Redux for enterprise ERP systems at Spericorn Technologies",
      "Scroll-driven and 3D interfaces with GSAP, ScrollTrigger and Three.js",
    ],
    stack: ["React", "TypeScript", "Redux", "GSAP"],
  },
  {
    role: "UI Developer",
    years: 6,
    note: "",
    summary: "Turned design files into fast, responsive interfaces across many brands and markets.",
    points: [
      "Responsive, cross-browser HTML, CSS and JavaScript from Figma and PSD designs",
      "CMS-driven brand websites, including regional sites rolled out across 80+ countries",
    ],
    stack: ["Angular", "JavaScript", "SASS", "WordPress"],
  },
  {
    role: "Web Designer",
    years: 3,
    note: "Where it started",
    summary: "Learned layout, typography and colour before writing production code.",
    points: [
      "Designed websites and landing pages from brief to handoff",
      "Built the visual foundation that still shapes how I develop interfaces",
    ],
    stack: ["Design", "HTML", "CSS"],
  },
];

const TOTAL_YEARS = STAGES.reduce((n, s) => n + s.years, 0);

const HIGHLIGHTS = [
  { title: "Nestlé regional brands", text: "Brand websites delivered for markets across 80+ countries, including KitKat, Maggi and NIDO sites for Nestlé Arabia." },
  { title: "Spericorn Technologies", text: "Enterprise ERP systems built with React, TypeScript and Redux." },
  { title: "Freelance and client work", text: "Cinematic brand sites and full-stack tools for clients such as Candour Auto Tech and Happiest Weddings." },
];

export default function Experience() {
  const trackRef = useRef<HTMLOListElement | null>(null);
  const [progress, setProgress] = useState(0);
  const reduced = usePrefersReducedMotion();

  // The timeline line fills as the list scrolls through the viewport.
  useEffect(() => {
    if (reduced) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = trackRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = (window.innerHeight * 0.65 - r.top) / r.height;
      setProgress(Math.max(0, Math.min(1, p)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <section id="experience" className="text-[15px] relative bg-slate-950/75 text-slate-100 py-24 md:py-32 border-t border-white/5 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-14">
          {/* Summary */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <AshReveal
                as="h2"
                by="char"
                text={`${TOTAL_YEARS} years, three disciplines.`}
                className="text-[40px] font-black tracking-tight leading-[1.1]"
              />
              <AshReveal
                delay={200}
                text="Design taught me what good looks like. UI development taught me how to build it at scale. React lets me do both inside real products."
                className="mt-6 text-[15px] leading-relaxed text-slate-300 max-w-md"
              />

              {/* Proportional career bar */}
              <div className="mt-10 max-w-md" aria-hidden="true">
                <div className="flex h-3 gap-1">
                  {[...STAGES].reverse().map((s, i) => (
                    <div
                      key={s.role}
                      className="rounded-full"
                      style={{ flexGrow: s.years, background: tint(35 + i * 30) }}
                    />
                  ))}
                </div>
                <div className="mt-3 flex gap-1 text-[12px] text-slate-400">
                  {[...STAGES].reverse().map((s) => (
                    <span key={s.role} style={{ flexGrow: s.years, flexBasis: 0 }} className="truncate">
                      {s.years} yrs
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="lg:col-span-8">
            <ol ref={trackRef} className="relative pl-10 md:pl-14">
              <span className="absolute left-[11px] md:left-[15px] top-2 bottom-2 w-px bg-white/10" aria-hidden="true" />
              <span
                className="absolute left-[11px] md:left-[15px] top-2 bottom-2 w-px origin-top"
                style={{
                  background: ACCENT,
                  transform: `scaleY(${progress})`,
                  boxShadow: `0 0 10px ${tint(60)}`,
                }}
                aria-hidden="true"
              />

              {STAGES.map((s, i) => {
                const reached = progress * STAGES.length > i + 0.15;
                return (
                  <li key={s.role} className="relative pb-14 last:pb-0">
                    <span
                      className="absolute -left-10 md:-left-14 top-1.5 grid h-6 w-6 place-items-center rounded-full border bg-slate-950 transition-colors duration-500"
                      style={{ borderColor: reached ? ACCENT : "rgba(255,255,255,0.2)" }}
                      aria-hidden="true"
                    >
                      <span
                        className="h-2 w-2 rounded-full transition-all duration-500"
                        style={{ background: reached ? ACCENT : "transparent", boxShadow: reached ? `0 0 10px ${tint(80)}` : "none" }}
                      />
                    </span>

                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <AshReveal as="h3" by="char" text={s.role} className="text-[22px] font-bold tracking-tight" />
                      <p className="text-slate-400">
                        {s.years} years{s.note ? `, ${s.note.toLowerCase()}` : ""}
                      </p>
                    </div>
                    <AshReveal delay={150} text={s.summary} className="mt-3 text-[15px] text-slate-300 max-w-2xl" />
                    <ul className="mt-4 space-y-2 text-slate-400 max-w-2xl">
                      {s.points.map((p) => (
                        <li key={p} className="flex gap-3">
                          <span className="mt-2.5 h-1 w-3 shrink-0 rounded-full" style={{ background: tint(70) }} aria-hidden="true" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {s.stack.map((t) => (
                        <li key={t} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[13px] text-slate-300">
                          {t}
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Highlights */}
        <div className="mt-24">
          <AshReveal as="h3" by="char" text="Work I’m proud of" className="text-[20px] font-bold tracking-tight" />
          <ul className="mt-6 grid md:grid-cols-3 gap-4">
            {HIGHLIGHTS.map((h, i) => (
              <li key={h.title}>
                <Reveal delay={i * 90} className="h-full">
                  <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                    <AshReveal as="h4" text={h.title} className="text-[16px] font-bold" />
                    <AshReveal delay={120} text={h.text} className="mt-2 text-slate-400 leading-relaxed" />
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
