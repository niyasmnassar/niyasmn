"use client";

import { createElement, useEffect, useRef, useState, type CSSProperties, type ElementType } from "react";
import { usePrefersReducedMotion } from "./Reveal";

/** Deterministic pseudo-random in [0,1) so server and client render the same offsets. */
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

interface AshRevealProps {
  text: string;
  as?: ElementType;
  /** "char" for headings, "word" for paragraphs. */
  by?: "char" | "word";
  className?: string;
  style?: CSSProperties;
  /** Extra delay in ms before the first piece moves. */
  delay?: number;
}

/**
 * Text that dissolves like ash.
 * - Scrolls into view: pieces fly in out of the wind and settle.
 * - Scrolls out of view: pieces blur, drift and blow away in the scroll direction.
 * Re-runs every time the element enters or leaves.
 */
export default function AshReveal({ text, as = "p", by = "word", className, style, delay = 0 }: AshRevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(false);
  // -1: left through the top (blows up and right), 1: not reached yet / left through the bottom
  const [dir, setDir] = useState<1 | -1>(1);
  const SLOW = 1.6;

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
        } else {
          setShown(false);
          setDir(entry.boundingClientRect.top < 0 ? -1 : 1);
        }
      },
      { threshold: 0.1, rootMargin: "-6% 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  if (reduced) return createElement(as, { className, style }, text);

  const isChar = by === "char";
  const stagger = isChar ? 16 : 55 * SLOW;
  const reach = isChar ? 1 : 1.6;
  let idx = 0;

  const piece = (content: string, key: string) => {
    const i = idx++;
    const dx = (30 + rnd(i, 1) * 120) * reach * -dir; // leaving up -> blows right, arriving from below -> comes from the left
    const dy = (14 + rnd(i, 2) * 60) * reach * dir * -1;
    const rot = (rnd(i, 3) - 0.5) * 40;
    const d = delay + Math.min(i * stagger, 750 * SLOW) * (shown ? 1 : 0.45);
    const dur = (shown ? 950 : 750) * SLOW;
    const s: CSSProperties = {
      display: "inline-block",
      willChange: "transform, opacity, filter",
      opacity: shown ? 1 : 0,
      filter: shown ? "blur(0px)" : "blur(7px)",
      transform: shown ? "translate3d(0,0,0) rotate(0deg) scale(1)" : `translate3d(${dx}px, ${dy}px, 0) rotate(${rot}deg) scale(0.6)`,
      transition: `transform ${dur}ms cubic-bezier(.2,.7,.2,1) ${d}ms, opacity ${dur * 0.8}ms ease ${d}ms, filter ${dur}ms ease ${d}ms`,
    };
    return (
      <span key={key} style={s}>
        {content}
      </span>
    );
  };

  const words = text.split(" ");
  const body = words.map((w, wi) => (
    <span key={wi}>
      <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
        {isChar ? Array.from(w).map((c, ci) => piece(c, `${wi}-${ci}`)) : piece(w, `${wi}`)}
      </span>
      {wi < words.length - 1 ? " " : null}
    </span>
  ));

  return createElement(
    as,
    { ref, className, style },
    <span className="sr-only">{text}</span>,
    <span aria-hidden="true">{body}</span>
  );
}
