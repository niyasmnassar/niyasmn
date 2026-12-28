"use client";

import { useEffect, useRef } from "react";

interface GalaxyBackgroundProps {
  color: string;
}

interface Star {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  depth: number;
  speed: number;
  phase: number;
}

function colorToRgb(color: string) {
  const hex = color.replace("#", "");
  const value = Number.parseInt(hex, 16);

  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

export default function GalaxyBackground({ color }: GalaxyBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const colorRef = useRef(color);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    colorRef.current = color;
    redrawRef.current?.();
  }, [color]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars: Star[] = Array.from({ length: 220 }, (_, index) => {
      const arm = index % 3;
      const radius = Math.sqrt(Math.random()) * 0.48;
      const angle = radius * 16 + arm * ((Math.PI * 2) / 3) + (Math.random() - 0.5) * 1.2;
      const inArm = index < 140;

      return {
        x: inArm ? 0.64 + Math.cos(angle) * radius * 0.75 : Math.random(),
        y: inArm ? 0.46 + Math.sin(angle) * radius * 0.72 : Math.random(),
        radius: Math.random() * 1.25 + 0.35,
        opacity: Math.random() * 0.55 + 0.2,
        depth: Math.random() * 1.4 + 0.2,
        speed: Math.random() * 0.003 + 0.001,
        phase: Math.random() * Math.PI * 2,
      };
    });

    let width = 0;
    let height = 0;
    let frameId = 0;
    let lastFrameTime = 0;
    let elapsed = 0;
    let pointerX = 0;
    let pointerY = 0;
    let currentX = 0;
    let currentY = 0;
    let scrollY = window.scrollY;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerX = (event.clientX / width - 0.5) * 18;
      pointerY = (event.clientY / height - 0.5) * 14;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
    };

    const draw = (timestamp: number) => {
      if (timestamp - lastFrameTime >= 32 || lastFrameTime === 0) {
        const delta = lastFrameTime ? Math.min(timestamp - lastFrameTime, 50) : 0;
        elapsed += delta;
        lastFrameTime = timestamp;
        currentX += (pointerX - currentX) * 0.025;
        currentY += (pointerY - currentY) * 0.025;

        context.clearRect(0, 0, width, height);
        const { r, g, b } = colorToRgb(colorRef.current);
        const accent = `rgba(${r}, ${g}, ${b}`;
        const scrollOffset = scrollY * 0.025;

        context.globalCompositeOperation = "screen";
        const nebulae = [
          { x: 0.64, y: 0.46, radius: Math.max(width, height) * 0.56, alpha: 0.11 },
          { x: 0.24, y: 0.78, radius: Math.max(width, height) * 0.36, alpha: 0.055 },
          { x: 0.9, y: 0.12, radius: Math.max(width, height) * 0.28, alpha: 0.045 },
        ];

        for (const nebula of nebulae) {
          const x = nebula.x * width + currentX * 0.45;
          const y = nebula.y * height + currentY * 0.45 + scrollOffset * 0.2;
          const gradient = context.createRadialGradient(x, y, 0, x, y, nebula.radius);
          gradient.addColorStop(0, `${accent}, ${nebula.alpha})`);
          gradient.addColorStop(0.38, `${accent}, ${nebula.alpha * 0.42})`);
          gradient.addColorStop(1, `${accent}, 0)`);
          context.fillStyle = gradient;
          context.fillRect(0, 0, width, height);
        }

        for (const star of stars) {
          const x = (star.x * width + currentX * star.depth + width) % width;
          const y = (star.y * height + currentY * star.depth + scrollOffset * star.depth + elapsed * star.speed + height) % height;
          const twinkle = 0.72 + Math.sin(elapsed * 0.001 + star.phase) * 0.28;
          context.beginPath();
          context.arc(x, y, star.radius, 0, Math.PI * 2);
          context.fillStyle = `${accent}, ${star.opacity * twinkle})`;
          context.fill();
        }

        context.globalCompositeOperation = "source-over";
      }

      if (!reducedMotion) {
        frameId = window.requestAnimationFrame(draw);
      }
    };

    redrawRef.current = () => draw(performance.now());
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    frameId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      redrawRef.current = null;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
