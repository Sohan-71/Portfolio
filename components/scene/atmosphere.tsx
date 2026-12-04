"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Barely-there dust motes drifting upward through the evening air.
 * Fixed count, shared rAF, GPU transforms, paused when the tab hides.
 */
const COUNT = 14;

const MOTES = Array.from({ length: COUNT }, (_, i) => ({
  left: (i * 71 + 13) % 100,
  top: 55 + ((i * 37) % 45),
  size: i % 3 === 0 ? 2.5 : 1.5,
  drift: 14 + ((i * 11) % 22),
  dur: 16 + ((i * 7) % 14),
  delay: (i * 1.7) % 10,
}));

export default function Atmosphere(): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const els = Array.from(root.querySelectorAll<HTMLElement>(".dust"));
    let raf = 0;
    let last = performance.now();
    let running = true;

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      els.forEach((el) => {
        const t = parseFloat(el.dataset.t ?? "0") + dt;
        el.dataset.t = String(t);
        const dur = parseFloat(el.dataset.dur ?? "20");
        const phase = (t / dur) % 1;
        const drift = parseFloat(el.dataset.drift ?? "16");
        el.style.transform = `translate3d(${Math.sin(phase * Math.PI * 2) * 6}px, ${-phase * drift}px, 0)`;
        el.style.opacity = String(0.35 * Math.sin(phase * Math.PI));
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onVisibility = () => {
      running = !document.hidden;
      if (running) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div ref={rootRef} className="scene-layer" aria-hidden="true">
      {MOTES.map((m, i) => (
        <span
          key={i}
          className="dust"
          data-drift={m.drift}
          data-dur={m.dur}
          style={{
            left: `${m.left}%`,
            top: `${m.top}%`,
            width: m.size,
            height: m.size,
            animationDelay: `${m.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
