"use client";

import { useEffect, useRef } from "react";

// Floating pixels, breakaway pixels in deep blue and green shades that
// drift gently upward across the background. Subtle and professional:
// small squares, low alpha, slow motion, pointer-events none, sits behind
// the content. Pauses when the tab is hidden and respects reduced motion.

const SHADES = [
  "rgba(47, 107, 255, ", // deep blue
  "rgba(110, 168, 255, ", // light blue
  "rgba(52, 211, 153, ", // emerald
  "rgba(74, 222, 128, ", // bright green
  "rgba(16, 185, 129, ", // deep green
];

interface Pixel {
  x: number;
  y: number;
  size: number;
  shade: string;
  alpha: number;
  speed: number; // upward px per second
  sway: number; // horizontal sway amplitude px
  swaySpeed: number;
  phase: number;
  breakaway: boolean; // a few pixels drift off diagonally and fade, then respawn
  driftX: number;
}

function makePixel(w: number, h: number, anywhere = false): Pixel {
  const breakaway = Math.random() < 0.18;
  return {
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : h + 10 + Math.random() * 60,
    size: 2 + Math.random() * 3.5,
    shade: SHADES[Math.floor(Math.random() * SHADES.length)],
    alpha: 0.12 + Math.random() * 0.3,
    speed: 6 + Math.random() * 16,
    sway: 6 + Math.random() * 18,
    swaySpeed: 0.3 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
    breakaway,
    driftX: (Math.random() - 0.5) * 40,
  };
}

export default function FloatingPixels() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = window.innerWidth;
    let h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const count = Math.min(56, Math.floor((w * h) / 26000));
    let pixels: Pixel[] = Array.from({ length: count }, () => makePixel(w, h, true));

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pixels) {
        ctx.fillStyle = `${p.shade}${p.alpha})`;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      void t;
    };

    if (reduced) {
      draw(0);
      return;
    }

    let raf = 0;
    let last = performance.now();
    let visible = !document.hidden;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) {
        last = now;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const time = now / 1000;
      for (let i = 0; i < pixels.length; i++) {
        const p = pixels[i];
        p.y -= p.speed * dt;
        p.x += (Math.sin(time * p.swaySpeed + p.phase) * p.sway * dt) / 2;
        if (p.breakaway) p.x += p.driftX * dt * 0.6;
        if (p.y < -12 || p.x < -20 || p.x > w + 20) {
          pixels[i] = makePixel(w, h);
        }
      }
      draw(now);
    };

    const onVisibility = () => {
      visible = !document.hidden;
    };
    const onResize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", onResize);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pixels-canvas" aria-hidden="true" />;
}
