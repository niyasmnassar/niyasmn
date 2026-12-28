"use client";

import { useContext, useEffect, useState } from "react";
import { ThemeContext } from "../Layout/ThemeWrapper";
import AxeviaParticles from "../Ui/AxeviaParticles";
import AshText from "../Ui/AshText";

export default function Hero() {
  const activeColor = useContext(ThemeContext);
  const titleColor = `color-mix(in srgb, ${activeColor} 35%, #f8fafc)`;
  const paragraphColor = `color-mix(in srgb, ${activeColor} 20%, #cbd5e1)`;
  const [localTime, setLocalTime] = useState("--:-- --");

  useEffect(() => {
    const updateTime = () => {
      setLocalTime(
        new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
          .format(new Date())
          .replace("am", "a.m.")
          .replace("pm", "p.m.")
      );
    };

    updateTime();
    const intervalId = window.setInterval(updateTime, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section className="relative min-h-[calc(100vh)] bg-transparent text-white flex items-center ps-8 md:ps-16 pe-0 overflow-hidden">

      <div className="max-w-xl relative z-10">
        <span className="text-xs uppercase tracking-widest font-mono" style={{ color: activeColor }}>
          [ Full Stack Developer | Motion Designer | Creative Technologist ]
        </span>
        <AshText
          as="h1"
          text="NIYAS M N"
          className="text-5xl md:text-7xl font-black mt-4 mb-6 tracking-tight transition-colors duration-300"
          style={{ color: titleColor }}
        />
        <AshText
          as="p"
          text="WHERE MOTION, CODE, AND CREATIVITY DO THE TALKING — CRAFTING IMMERSIVE DIGITAL EXPERIENCES."
          className="font-light leading-relaxed mb-8 transition-colors duration-300"
          style={{ color: paragraphColor }}
        />
      </div>

      <div className="absolute bottom-6 left-8 right-8 md:bottom-8 md:left-16 md:right-16 z-10 grid grid-cols-1 gap-5 border-t border-white/10 pt-4 font-mono sm:grid-cols-2 sm:gap-8">
        <div>
          <p className="text-sm text-slate-400">Wanna Say Hello?</p>
          <a
            href="mailto:niyasmn786@gmail.com"
            className="mt-1 inline-block text-sm font-medium transition-colors hover:underline sm:text-base"
            style={{ color: paragraphColor }}
          >
            niyasmn786@gmail.com
          </a>
        </div>
        <div className="sm:text-right">
          <p className="text-sm text-slate-400">Local Time · Trivandrum</p>
          <p className="mt-1 text-sm font-medium text-slate-200 sm:text-base" aria-live="polite">
            {localTime}
          </p>
        </div>
      </div>

      {/* Background: soft glow behind the portrait, tinted by the active theme colour */}
      <div
        className="absolute inset-0 pointer-events-none transition-[background] duration-500"
        style={{ background: `radial-gradient(ellipse 50% 75% at 82% 55%, ${activeColor}30 0%, ${activeColor}0d 45%, transparent 75%)` }}
      />

      {/* Background: faint grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.08]"
        style={{
          backgroundImage: `linear-gradient(${activeColor} 1px, transparent 1px), linear-gradient(90deg, ${activeColor} 1px, transparent 1px)`,
          backgroundSize: "56px 56px",
          WebkitMaskImage: "radial-gradient(ellipse 60% 80% at 75% 50%, black 5%, transparent 75%)",
          maskImage: "radial-gradient(ellipse 60% 80% at 75% 50%, black 5%, transparent 75%)",
        }}
      />

      {/* Particle portrait */}
      <AxeviaParticles imageSrc="/images/portrait.jpg" tintColor={activeColor} />
    </section>
  );
}