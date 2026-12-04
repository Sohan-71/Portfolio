"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* ============================================================
   Foreground planes — Kage's depth staging, over this site's plate.

   Kage frames each chapter with cut-out planes (a wall on one
   edge, a pine on the other) that drift at different rates as
   the walk goes deeper, so the frame reads as depth rather than
   as a flat illustration. The same staging here sits in the
   gutters, well outside the text column, and drifts on scroll.

   Each plane is two elements on purpose: the outer carries the
   scrubbed scroll drift, the inner the idle breath. Two GSAP
   tweens must never share one element — the second silently wins.
   ============================================================ */

type Plane = {
  src: string;
  /** Parallax strength. 0 rides with the page, 1 travels furthest. */
  depth: number;
  className: string;
  /** Seconds for one idle breath. */
  breath: number;
};

/** Ordered far → near. DOM order is paint order, so this list is also
 *  what makes the nearer cut-outs overlap the further ones. */
const PLANES: Plane[] = [
  { src: "/scene-fg/hill.webp", depth: 0.16, className: "fg-plane--hill", breath: 34 },
  { src: "/scene-fg/garden-bush.webp", depth: 0.34, className: "fg-plane--bush", breath: 30 },
  { src: "/scene-fg/basalt-stones.webp", depth: 0.54, className: "fg-plane--stones", breath: 22 },
  { src: "/scene-fg/tall-grass.webp", depth: 1, className: "fg-plane--grass", breath: 18 },
];

export default function ForegroundPlanes(): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      for (const plane of PLANES) {
        const outer = root.querySelector<HTMLElement>(
          `[data-fg="${plane.className}"]`
        );
        const inner = outer?.firstElementChild as HTMLElement | null;
        if (!outer || !inner) continue;

        // Scroll drift — the outer layer, so it composes with the rig's
        // dolly rather than fighting it. Nearer planes travel further.
        gsap.to(outer, {
          xPercent: -7 * plane.depth,
          yPercent: -3.5 * plane.depth,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 1.1,
          },
        });

        // Idle breath — glacial, per-plane period so they never sync up.
        gsap.to(inner, {
          xPercent: 0.8 * plane.depth,
          yPercent: -0.5 * plane.depth,
          duration: plane.breath,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="fg-root" aria-hidden="true">
      {PLANES.map((plane) => (
        <div key={plane.src} className="fg-plane" data-fg={plane.className}>
          <div
            className={`fg-plane__art ${plane.className}`}
            style={{ backgroundImage: `url(${plane.src})` }}
          />
        </div>
      ))}
    </div>
  );
}
