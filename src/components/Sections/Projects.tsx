"use client";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { ACCENT, Reveal, tint } from "../Ui/Reveal";
import AshReveal from "../Ui/AshReveal";

type Category = "Cinematic" | "Web apps" | "Brand sites";
type Pattern = "rings" | "grid" | "dots" | "waves" | "blocks";

interface Project {
  title: string;
  category: Category;
  summary: string;
  stack: string[];
  pattern: Pattern;
  featured?: boolean;
  image?: string; // optional: /images/projects/xyz.jpg in /public replaces the generated cover
  links?: { label: string; href: string }[];
}

// Add `image` and `links` as you collect screenshots and live URLs.
const PROJECTS: Project[] = [
 {
    title: "CafeCap",
    category: "Cinematic",
    summary: "A scroll-driven single-page site for a premium coffee brand.",
    stack: ["fullstack","React", "GSAP", "Tailwind CSS", "node", "Express", "firebase & firestore"],
    links: [{ label: "cafecap.in", href: "https://www.cafecap.in/" }],
    pattern: "waves",
    image: "images/projects/cafecap.jpeg",
  },
  {
    title: "Candour Auto Tech Invoice App",
    category: "Web apps",
    summary: "Automotive invoice generator featuring an exact match for Candour Auto Tech PDF branding, custom waves, vector logo, and high-fidelity PDF export.",
    stack: ["Fullstack", "React", "Node.js", "express", "Typescript", "Tailwind CSS", "vite","firebase & firestore"],
    pattern: "grid",
    image: "images/projects/cat-invoice-app.jpeg",
  },
  {
    title: "Candour Auto Tech Incentive App",
    category: "Web apps",
    summary: "Workshop labor work tracking application for car mechanics to log hours per vehicle, calculate incentives, and provide manager dashboards for performance metrics and monthly payouts.",
    stack: ["Fullstack", "React", "Node.js", "express", "Typescript", "Tailwind CSS", "vite","firebase & firestore"],
    pattern: "dots",
    image: "images/projects/cat-incentive-tracker.jpeg",
  },
  {
    title: "Candour Auto Tech Tools App",
    category: "Web apps",
    summary: "Professional car workshop tools inventory management with barcode scanning, tool assignments, health checks, automated overdue notifications, and Gemini AI maintenance diagnostics.",
    stack: ["Fullstack", "React", "Node.js", "express", "Typescript", "Tailwind CSS", "vite","firebase & firestore"],
    pattern: "rings",
    image: "images/projects/cat-tools-app.jpeg",
  },
  {
    title: "Mulaqath App",
    category: "Brand sites",
    summary: "a religious app to securely track and share daily activities, meet person locations, and address details with real-time sync, secure geo-tagging, and collaborator updates.",
    stack: ["Fullstack", "React", "TypeScript", "node.js", "express", "Tailwind CSS", "vite","firebase & firestore"],
    pattern: "waves",
    image: "images/projects/mulaqath-app.jpeg",
  },
  {
    title: "Nestlé Arabia brand sites",
    category: "Brand sites",
    summary: "Regional brand websites for KitKat, Maggi, Nestlé Desserts and NIDO, part of Nestlé's rollout across 80+ countries.",
    stack: ["WordPress", "JavaScript", "SASS"],
    pattern: "blocks",
    image: "images/projects/nestle-products.jpg",
    links: [
      { label: "kitkatarabia.com", href: "https://kitkatarabia.com" },
      { label: "maggiarabia.com", href: "https://maggiarabia.com" },
      { label: "nestledessertsarabia.com", href: "https://nestledessertsarabia.com" },
    ],
  },
  {
    title: "Inward and Outward Register",
    category: "Web apps",
    summary: "A full-stack register for a workshop, with a dashboard, OCR scanner, entry forms and Firebase sign-in.",
    stack: ["React", "Vite", "Node.js", "Firebase"],
    pattern: "dots",
     image: "images/projects/inwardoutward-ss.png",
     links: [{ label: "Live demo", href: "https://www.candourautotech.com/catInoutwardentry/" }],
  },
];

const FILTERS: ("All" | Category)[] = ["All", "Cinematic", "Brand sites", "Web apps"];

/** Generated cover, drawn in the theme colour. Swapped for a real image when `image` is set. */
function Cover({ project, zoom = true }: { project: Project; zoom?: boolean }) {
  if (project.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={project.image} alt="" className="h-full w-full object-cover" loading="lazy" />;
  }
  const stroke = tint(45);
  const faint = tint(18);
  return (
    <svg
      viewBox="0 0 400 250"
      preserveAspectRatio="xMidYMid slice"
      className={`h-full w-full ${zoom ? "transition-transform duration-700 group-hover:scale-105" : ""}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`glow-${project.title.replace(/\W/g, "")}`} cx="70%" cy="40%" r="70%">
          <stop offset="0%" stopColor={tint(22)} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      <rect width="400" height="250" fill="#050a18" />
      <rect width="400" height="250" fill={`url(#glow-${project.title.replace(/\W/g, "")})`} />
      {project.pattern === "rings" &&
        [30, 60, 90, 120, 150].map((r, i) => (
          <circle key={r} cx="270" cy="110" r={r} fill="none" stroke={i % 2 ? faint : stroke} strokeWidth="1" />
        ))}
      {project.pattern === "grid" &&
        Array.from({ length: 12 }).map((_, i) => (
          <g key={i}>
            <line x1={i * 36} y1="0" x2={i * 36} y2="250" stroke={faint} />
            <line x1="0" y1={i * 24} x2="400" y2={i * 24} stroke={faint} />
          </g>
        ))}
      {project.pattern === "dots" &&
        Array.from({ length: 11 }).flatMap((_, row) =>
          Array.from({ length: 18 }).map((__, col) => {
            const d = Math.hypot(col - 12, row - 4);
            return <circle key={`${row}-${col}`} cx={20 + col * 22} cy={20 + row * 21} r={Math.max(0.8, 4.5 - d * 0.4)} fill={tint(Math.max(10, 70 - d * 6))} />;
          })
        )}
      {project.pattern === "waves" &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <path
            key={i}
            d={`M0 ${70 + i * 24} C 80 ${40 + i * 24}, 140 ${110 + i * 24}, 220 ${70 + i * 24} S 340 ${40 + i * 24}, 400 ${80 + i * 24}`}
            fill="none"
            stroke={i % 2 ? faint : stroke}
            strokeWidth="1.2"
          />
        ))}
      {project.pattern === "blocks" && (
        <g fill="none" stroke={stroke}>
          <rect x="40" y="40" width="130" height="80" rx="6" />
          <rect x="185" y="40" width="175" height="36" rx="6" stroke={faint} />
          <rect x="185" y="88" width="80" height="32" rx="6" stroke={faint} />
          <rect x="275" y="88" width="85" height="32" rx="6" />
          <rect x="40" y="134" width="320" height="64" rx="6" stroke={faint} />
          <path d="M60 178 L110 158 L160 170 L220 148 L290 165 L340 150" />
        </g>
      )}
    </svg>
  );
}

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div
        className="relative flex flex-col w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl h-full max-h-[90vh] md:max-h-[80vh] lg:max-h-[75vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aspect-[22/8] shrink-0">
          <Cover project={project} zoom={false} />
        </div>
        <button
          ref={closeRef}
          onClick={onClose}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          aria-label="Close project details"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        <div className="thin-scroll p-6 md:p-8 min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <p className="text-[13px] text-slate-400">{project.category}</p>
          <h3 className="mt-1 text-[20px] text-md-[18px] text-sm-[16px] font-black tracking-tight">{project.title}</h3>
          <p className="mt-4 text-slate-300 leading-relaxed">{project.summary}</p>

          <ul className="mt-5 flex flex-wrap gap-2">
            {project.stack.map((t) => (
              <li key={t} className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[13px] text-slate-300">
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap gap-3">
            {project.links?.map((l) => (
              <a
                key={l.href}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full px-5 py-2.5 text-[13px] font-semibold text-slate-950 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                style={{ background: ACCENT }}
              >
                Visit {l.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={onClose}
              className="rounded-full border border-white/20 px-5 py-2.5 text-[13px] font-semibold hover:border-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Ask for a walkthrough
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [open, setOpen] = useState<Project | null>(null);

  const visible = useMemo(() => (filter === "All" ? PROJECTS : PROJECTS.filter((p) => p.category === filter)), [filter]);

  return (
    <section id="projects" className="text-[15px] relative bg-slate-950/75 text-slate-100 py-24 md:py-32 border-t border-white/5 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8">
          <div>
            <AshReveal
              as="h2"
              by="char"
              text="Selected work"
              className="text-[40px] font-black tracking-tight leading-[1.1] max-w-2xl"
            />
            <AshReveal
              delay={200}
              text="Cinematic landing pages, brand sites and business apps. Select any project for details."
              className="mt-6 text-[15px] text-slate-300 max-w-xl leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
            {FILTERS.map((f) => {
              const active = f === filter;
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  aria-pressed={active}
                  className="rounded-full border px-4 py-2 text-[13px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  style={
                    active
                      ? { background: ACCENT, color: "#020617", borderColor: "transparent" }
                      : { borderColor: "rgba(255,255,255,0.15)", color: "#cbd5e1" }
                  }
                >
                  {f}
                </button>
              );
            })}
          </div>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p, i) => (
            <li key={p.title} className={p.featured ? "lg:col-span-2" : ""}>
              <Reveal delay={Math.min(i, 5) * 60} className="h-full">
                <button
                  onClick={() => setOpen(p)}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] text-left transition-colors hover:border-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <div className={`overflow-hidden ${p.featured ? "aspect-[16/7]" : "aspect-[16/10]"}`}>
                    <Cover project={p} />
                  </div>
                  <div className="flex flex-1 flex-col p-5 md:p-6">
                    <div className="flex items-baseline justify-between gap-4">
                      <AshReveal as="h3" text={p.title} className="text-[17px] font-bold tracking-tight" />
                      <span className="shrink-0 text-[12px] text-slate-400">{p.category}</span>
                    </div>
                    <AshReveal delay={120} text={p.summary} className="mt-2 text-slate-400 leading-relaxed line-clamp-2" />
                    <ul className="mt-4 flex flex-wrap gap-2 pt-1">
                      {p.stack.slice(0, 3).map((t) => (
                        <li key={t} className="rounded-full px-2.5 py-0.5 text-[12px] text-slate-300" style={{ background: tint(10) }}>
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                </button>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>

      {open && createPortal(<ProjectModal project={open} onClose={() => setOpen(null)} />, document.body)}
    </section>
  );
}
