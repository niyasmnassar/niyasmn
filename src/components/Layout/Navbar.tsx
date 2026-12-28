"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ACCENT, tint, usePrefersReducedMotion } from "../Ui/Reveal";

const EMAIL = "niyasmn786@gmail.com";

const LINKS = [
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

const EASE = "cubic-bezier(.76,0,.24,1)";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const reduced = usePrefersReducedMotion();

  const close = useCallback(() => setOpen(false), []);

  // Scroll-spy: highlight the section that sits in the middle of the viewport.
  useEffect(() => {
    const els = LINKS.map((l) => document.querySelector(l.href)).filter(Boolean) as Element[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Lock page scroll, close on Escape, close when the viewport grows to desktop.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onResize = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const dur = reduced ? 0 : 800;
  const line = `transition-all duration-500 ease-[cubic-bezier(.76,0,.24,1)] ${reduced ? "!duration-0" : ""}`;

  return (
    <>
      <nav
        className={`fixed top-0 left-0 w-full z-50 border-b transition-colors duration-500 ${
          open ? "bg-transparent border-transparent" : "bg-slate-950/80 backdrop-blur-md border-slate-800"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <a
              href="#"
              onClick={close}
              className="flex-shrink-0 text-white font-bold text-lg tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Niyas M N
            </a>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-1">
              {LINKS.map((l) => {
                const on = active === l.href;
                return (
                  <a
                    key={l.href}
                    href={l.href}
                    aria-current={on ? "true" : undefined}
                    className={`group relative px-3 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-white ${
                      on ? "text-white" : "text-slate-300 hover:text-white"
                    }`}
                  >
                    {l.label}
                    <span
                      className="absolute left-3 right-3 bottom-1 h-px origin-left transition-transform duration-500"
                      style={{
                        background: ACCENT,
                        transform: on ? "scaleX(1)" : "scaleX(0)",
                        transitionTimingFunction: EASE,
                      }}
                      aria-hidden="true"
                    />
                    <span
                      className="absolute left-3 right-3 bottom-1 h-px origin-left scale-x-0 bg-white/40 transition-transform duration-500 group-hover:scale-x-100"
                      style={{ transitionTimingFunction: EASE, opacity: on ? 0 : 1 }}
                      aria-hidden="true"
                    />
                  </a>
                );
              })}
            </div>

            {/* Hamburger */}
            <button
              ref={buttonRef}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-controls="mobile-menu"
              aria-expanded={open}
              className="group md:hidden relative grid h-12 w-12 place-items-center rounded-full border text-slate-100 transition-colors duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              style={{
                borderColor: open ? tint(60) : "rgba(255,255,255,0.15)",
                background: open ? tint(10) : "rgba(255,255,255,0.03)",
              }}
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span className="relative block h-4 w-6" aria-hidden="true">
                <span
                  className={`absolute left-0 top-0 h-[2px] w-full rounded-full bg-current ${line}`}
                  style={{
                    transform: open ? "translateY(7px) rotate(45deg)" : "none",
                    background: open ? ACCENT : undefined,
                  }}
                />
                <span
                  className={`absolute right-0 top-[7px] h-[2px] rounded-full bg-current ${line} ${
                    open ? "w-full scale-x-0 opacity-0" : "w-2/3 group-hover:w-full"
                  }`}
                />
                <span
                  className={`absolute left-0 top-[14px] h-[2px] rounded-full bg-current ${line} ${
                    open ? "w-full" : "w-1/2 group-hover:w-full"
                  }`}
                  style={{
                    transform: open ? "translateY(-7px) rotate(-45deg)" : "none",
                    background: open ? ACCENT : undefined,
                  }}
                />
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* Full-screen menu. Sits outside <nav> because backdrop-blur would trap a fixed child inside it. */}
      <div
        id="mobile-menu"
        aria-hidden={!open}
        className="md:hidden fixed inset-0 z-40 overflow-hidden bg-slate-950 text-slate-100"
        style={{
          clipPath: open ? "circle(150% at calc(100% - 40px) 32px)" : "circle(0px at calc(100% - 40px) 32px)",
          visibility: open ? "visible" : "hidden",
          transition: `clip-path ${dur}ms ${EASE}, visibility 0s linear ${open ? 0 : dur}ms`,
        }}
      >
        {/* glow + faint grid in the theme colour */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(ellipse 80% 55% at 90% 100%, ${tint(18)} 0%, transparent 70%)` }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `linear-gradient(${tint(70)} 1px, transparent 1px), linear-gradient(90deg, ${tint(70)} 1px, transparent 1px)`,
            backgroundSize: "56px 56px",
            WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 80% 40%, black 5%, transparent 75%)",
            maskImage: "radial-gradient(ellipse 70% 60% at 80% 40%, black 5%, transparent 75%)",
          }}
          aria-hidden="true"
        />

        <div className="relative flex h-full flex-col justify-between px-6 sm:px-10 pt-24 pb-10 overflow-y-auto">
          <ul>
            {LINKS.map((l, i) => {
              const on = active === l.href;
              const delay = open && !reduced ? 350 + i * 90 : 0;
              return (
                <li key={l.href} className="relative overflow-hidden">
                  <a
                    href={l.href}
                    onClick={close}
                    tabIndex={open ? 0 : -1}
                    aria-current={on ? "true" : undefined}
                    className="group block py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
                  >
                    <span className="block overflow-hidden">
                      <span
                        className="block text-[clamp(0.25rem,11vw,4.25rem)] font-black leading-[1.05] tracking-tight transition-[transform,color] duration-[900ms] group-hover:translate-x-3"
                        style={{
                          transform: open ? undefined : "translateY(110%)",
                          transitionTimingFunction: "cubic-bezier(.2,.7,.2,1)",
                          transitionDelay: `${delay}ms, 0ms`,
                          color: on ? ACCENT : undefined,
                        }}
                      >
                        <span className="transition-colors duration-300 group-hover:[color:var(--ash-accent)]" style={{ ["--ash-accent" as string]: ACCENT }}>
                          {l.label}
                        </span>
                      </span>
                    </span>
                  </a>
                  {/* hairline that draws in from the left */}
                  <span
                    className="absolute bottom-0 left-0 h-px w-full origin-left"
                    style={{
                      background: "rgba(255,255,255,0.12)",
                      transform: open ? "scaleX(1)" : "scaleX(0)",
                      transition: `transform 900ms ${EASE} ${open && !reduced ? 300 + i * 90 : 0}ms`,
                    }}
                    aria-hidden="true"
                  />
                </li>
              );
            })}
          </ul>

          <div
            className="mt-10 grid gap-5 font-mono text-sm"
            style={{
              opacity: open ? 1 : 0,
              transform: open ? "none" : "translateY(16px)",
              transition: `opacity 700ms ease ${open && !reduced ? 850 : 0}ms, transform 700ms ${EASE} ${open && !reduced ? 850 : 0}ms`,
            }}
          >
            <p className="inline-flex items-center gap-2 text-slate-300">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:animate-none" style={{ background: ACCENT }} />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: ACCENT }} />
              </span>
              Open to new roles and freelance projects
            </p>
            <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t border-white/10 pt-5">
              <a
                href={`mailto:${EMAIL}`}
                onClick={close}
                tabIndex={open ? 0 : -1}
                className="font-medium hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                style={{ color: ACCENT }}
              >
                {EMAIL}
              </a>
              <span className="text-slate-400">Trivandrum, Kerala</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}