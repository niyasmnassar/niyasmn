"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

interface AshTextProps {
  as: "h1" | "p";
  text: string;
  className?: string;
  style?: CSSProperties;
}

type AshStyle = CSSProperties & {
  "--ash-in-delay": string;
  "--ash-out-delay": string;
  "--ash-drift-x": string;
  "--ash-drift-y": string;
};

export default function AshText({ as, text, className = "", style }: AshTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState<boolean | null>(null);
  const Tag = as;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="ash-reveal"
      data-visible={isVisible === null ? "pending" : String(isVisible)}
    >
      <Tag className={className} style={style} aria-label={text}>
        <span aria-hidden="true">
          {Array.from(text).map((character, index) => {
            const ashStyle: AshStyle = {
              "--ash-in-delay": `${index * 12}ms`,
              "--ash-out-delay": `${(text.length - index) * 5}ms`,
              "--ash-drift-x": `${((index * 17) % 31) - 15}px`,
              "--ash-drift-y": `${-12 - ((index * 13) % 23)}px`,
            };

            return (
              <span className="ash-letter" key={`${character}-${index}`} style={ashStyle}>
                {character === " " ? "\u00a0" : character}
              </span>
            );
          })}
        </span>
      </Tag>
    </div>
  );
}
