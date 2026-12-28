"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface ParallaxSectionProps {
  children: ReactNode;
  className?: string;
  speed?: number; // negative moves slower, positive moves faster (e.g., -0.1 to 0.1)
  id?: string;
}

export default function ParallaxSection({
  children,
  className = "",
  speed = 0.05,
  id,
}: ParallaxSectionProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    // Check for reduced motion preference
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let rafId: number;

    const handleScroll = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Check if section is currently in the viewport window
      if (rect.top <= windowHeight && rect.bottom >= 0) {
        // Calculate distance relative to the center of the viewport
        const distanceFromCenter = rect.top + rect.height / 2 - windowHeight / 2;
        setOffset(distanceFromCenter * speed);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          handleScroll();
          rafId = 0;
        });
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [speed]);

  return (
    <div id={id} ref={ref} className={`relative overflow-hidden ${className}`}>
      <div
        style={{
          transform: `translate3d(0, ${offset}px, 0)`,
          willChange: "transform",
        }}
      >
        {children}
      </div>
    </div>
  );
}