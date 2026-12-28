"use client";

import { ACCENT, CountUp, tint, useInView, usePrefersReducedMotion } from "../Ui/Reveal";
import AshReveal from "../Ui/AshReveal";

// Levels are your own self-assessment (0-100). Adjust freely.
const GROUPS = [
  {
    title: "Frameworks and language",
    skills: [
      { name: "React.js", level: 95 },
      { name: "TypeScript", level: 90 },
      { name: "Next.js", level: 88 },
      { name: "Redux", level: 88 },
      { name: "Angular", level: 85 },
    ],
  },
  {
    title: "Motion and 3D",
    skills: [
      { name: "GSAP and ScrollTrigger", level: 94 },
      { name: "Framer Motion", level: 85 },
      { name: "Lenis smooth scroll", level: 85 },
      { name: "Three.js and R3F", level: 78 },
    ],
  },
  {
    title: "Markup and styling",
    skills: [
      { name: "HTML5 and CSS3", level: 96 },
      { name: "Tailwind CSS", level: 92 },
      { name: "SASS", level: 90 },
      { name: "Design to code (Figma)", level: 92 },
    ],
  },
  {
    title: "Tooling and backend",
    skills: [
      { name: "Vite and Webpack", level: 85 },
      { name: "WordPress and CMS", level: 80 },
      { name: "Node.js and Express", level: 70 },
      { name: "Firebase", level: 70 },
      { name: "MongoDB", level: 65 },
    ],
  },
];

const ALSO = ["Git", "REST APIs", "PWA", "Responsive design", "Cross-browser testing", "Performance tuning", "SEO basics", "Space planning"];

const CERTS = [
  { title: "Anthropic Claude 101", when: "May 2026" },
  { title: "TestDome JavaScript, top 10%", when: "April 2022" },
];

function SkillGroup({ title, skills, groupIndex }: { title: string; skills: { name: string; level: number }[]; groupIndex: number }) {
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  const reduced = usePrefersReducedMotion();
  const run = inView || reduced;

  return (
    <div ref={ref} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8">
      <AshReveal as="h3" text={title} className="text-[17px] font-bold tracking-tight" />
      <ul className="mt-6 space-y-5">
        {skills.map((s, i) => {
          const delay = groupIndex * 80 + i * 110;
          return (
            <li key={s.name}>
              <div className="flex items-baseline justify-between text-[13px]">
                <span className="text-slate-200">{s.name}</span>
                <span className="text-slate-400">
                  <CountUp to={s.level} duration={1300} />%
                </span>
              </div>
              <div
                className="mt-2 h-2 rounded-full bg-white/10"
                role="progressbar"
                aria-label={s.name}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={s.level}
              >
                <div
                  className="relative h-full rounded-full"
                  style={{
                    width: run ? `${s.level}%` : "0%",
                    background: `linear-gradient(90deg, ${tint(35)}, ${ACCENT})`,
                    transition: reduced ? "none" : `width 1300ms cubic-bezier(.2,.7,.2,1) ${delay}ms`,
                  }}
                >
                  <span
                    className="absolute -right-1 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full"
                    style={{ background: ACCENT, boxShadow: `0 0 12px ${tint(90)}` }}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function Skills() {
  return (
    <section id="skills" className="text-[15px] relative bg-slate-950/75 text-slate-100 py-24 md:py-32 border-t border-white/5 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AshReveal
          as="h2"
          by="char"
          text="The tools I reach for every day."
          className="text-[40px] font-black tracking-tight leading-[1.1] max-w-3xl"
        />
        <AshReveal
          delay={200}
          text="React and TypeScript for structure, GSAP for motion, Tailwind for speed. Bars show my own sense of depth, not a test score."
          className="mt-6 text-[15px] text-slate-300 max-w-2xl leading-relaxed"
        />

        <div className="mt-14 grid md:grid-cols-2 gap-5">
          {GROUPS.map((g, i) => (
            <SkillGroup key={g.title} title={g.title} skills={g.skills} groupIndex={i} />
          ))}
        </div>

        <div className="mt-14 grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            <AshReveal as="h3" text="Also comfortable with" className="text-[17px] font-bold tracking-tight" />
            <ul className="mt-5 flex flex-wrap gap-2">
              {ALSO.map((t) => (
                <li key={t} className="rounded-full border border-white/10 px-4 py-1.5 text-[13px] text-slate-300">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <AshReveal as="h3" text="Certifications" className="text-[17px] font-bold tracking-tight" />
            <ul className="mt-5 space-y-3">
              {CERTS.map((c) => (
                <li key={c.title} className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-3">
                  <span className="text-slate-200">{c.title}</span>
                  <span className="text-[13px] text-slate-400 shrink-0">{c.when}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
