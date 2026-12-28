"use client";

import { ACCENT, CountUp, tint } from "../Ui/Reveal";
import AshReveal from "../Ui/AshReveal";

// Put your CV in /public and update the file name if needed.
const CV_URL = "/Niyas_MN_Full_Stack_Developer_CV.pdf";

const STATS = [
  { value: 13, suffix: "+", label: "years in frontend" },
  { value: 350, suffix: "+", label: "projects delivered" },
  { value: 300, suffix: "+", label: "international projects" },
];

const EXPECT = [
  { title: "Design fidelity", text: "Pixel-accurate builds from Figma, responsive from phone to wide screen." },
  { title: "Motion with purpose", text: "GSAP and scroll animation that guides attention instead of decorating." },
  { title: "Code that lasts", text: "Typed, componentised React that other developers can extend." },
];

const SECTORS = [
  { number: "02", title: "Immersive & creative", skills: ["Three.js", "WebGL", "GLSL Shaders", "GSAP", "Canvas API"] },
  { number: "03", title: "CMS & commerce", skills: ["WordPress", "WooCommerce", "Shopify"] },
  { number: "04", title: "Backend & data", skills: ["PHP", "Node.js", "MySQL", "REST", "GraphQL", "Express.js", "MongoDB", "Firebase", "Headless CMS"] },
  { number: "05", title: "Tooling & design", skills: ["Git", "Vite", "Tailwind CSS", "Figma"] },
];

export default function About() {
  return (
    <section
      id="about"
      className="relative text-[15px] bg-slate-950/75 text-slate-100 py-28 md:py-44 border-t border-white/5 scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-12">
        {/* Intro: headline left, story right */}
        <div className="grid lg:grid-cols-12 gap-x-16 gap-y-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <AshReveal
                as="h2"
                by="char"
                text="I design it, animate it, and ship it."
                className="text-[40px] font-black tracking-tight leading-[1.15]"
              />

              <div className="mt-10 flex flex-wrap gap-3">
                <a
                  href="#projects"
                  className="rounded-full px-6 py-3 text-[14px] font-semibold text-slate-950 transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  style={{ background: ACCENT }}
                >
                  See my work
                </a>
                <a
                  href={CV_URL}
                  download
                  className="rounded-full px-6 py-3 text-[14px] font-semibold border border-white/20 text-slate-100 transition-colors hover:border-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Download CV
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <div className="max-w-[34rem] space-y-7 leading-[1.85] text-slate-300">
              <AshReveal
                text="I’m Niyas, a senior frontend developer in Trivandrum. I started as a web designer, spent six years as a UI developer, and now build products in React, Angular and TypeScript."
              />
              <AshReveal
                delay={150}
                text="I’ve delivered Nestlé’s regional brand websites across 80+ countries and enterprise ERP systems at Spericorn Technologies, and I build cinematic, scroll-driven sites with GSAP and Three.js."
              />
              <AshReveal
                delay={300}
                text="Before software I worked as a civil engineer, so I think about layout, proportion and flow the way an architect does."
              />
            </div>
          </div>
        </div>

        {/* Numbers: no boxes, just space and a hairline */}
        <dl className="mt-28 md:mt-36 grid grid-cols-3 gap-6 border-t border-white/10 pt-12">
          {STATS.map((s) => (
            <div key={s.label}>
              <dd className="text-[40px] font-black tracking-tight leading-none" style={{ color: ACCENT }}>
                <CountUp to={s.value} suffix={s.suffix} />
              </dd>
              <dt className="mt-3 text-[13px] text-slate-400">{s.label}</dt>
            </div>
          ))}
        </dl>

        <div className="relative mt-24 overflow-hidden border-y border-white/10">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage: `radial-gradient(${tint(70)} 1px, transparent 1px)`,
              backgroundSize: "16px 16px",
            }}
            aria-hidden="true"
          />
          {SECTORS.map((sector) => (
            <div
              key={sector.number}
              className="relative grid gap-5 border-b border-white/10 py-6 last:border-b-0 md:grid-cols-[minmax(220px,1fr)_2fr] md:items-center md:gap-10"
            >
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.25em]" style={{ color: ACCENT }}>
                  SECTOR_{sector.number}
                </p>
                <AshReveal as="h3" text={sector.title} className="mt-2 font-mono text-sm font-bold uppercase tracking-[0.16em] text-slate-200" />
              </div>
              <ul className="flex flex-wrap gap-2">
                {sector.skills.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-300"
                    style={{ borderColor: tint(22) }}
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* What to expect */}
        <ul className="mt-24 md:mt-32 grid md:grid-cols-3 gap-14 md:gap-16">
          {EXPECT.map((e, i) => (
            <li key={e.title}>
              <span className="block h-px w-8" style={{ background: tint(70) }} aria-hidden="true" />
              <AshReveal as="h3" delay={i * 90} text={e.title} className="mt-5 text-[16px] font-bold" />
              <AshReveal delay={i * 90 + 120} text={e.text} className="mt-3 text-[14px] leading-[1.8] text-slate-400" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}