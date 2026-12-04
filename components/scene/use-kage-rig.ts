"use client";

import { useEffect, type RefObject } from "react";

/* ============================================================
   The Kage rig — ThreeUI's Kage landing page camera rig, ported
   from its WebGL rig onto the 2-D scene stage.

   The original walks a Catmull-Rom spline through six camera
   waypoints (position + fov). Scroll maps to a float waypoint
   index, that index is exponentially damped so the walk glides,
   an opening dolly eases in from further back, the parallax
   decays as the walk goes deeper, and a tall viewport pulls the
   camera back so the framing never crops.

   Everything below is that rig with the third axis folded into a
   2-D scale/offset. The waypoint count is Kage's; the values are
   retuned for a flat background plate rather than a 3-D temple.
   ============================================================ */

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const sat = (v: number) => clamp(v, 0, 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (e0: number, e1: number, x: number) => {
  const t = sat((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** Frame-rate independent damping — Kage's damp(). */
const damp = (cur: number, to: number, rate: number, dt: number) =>
  lerp(cur, to, 1 - Math.exp(-rate * dt));

/** easeInOutCubic — the spline's own pacing, between waypoints. */
const easeIO = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

type Waypoint = { scale: number; y: number; x: number };

/**
 * One waypoint per section, mirroring Kage's six-entry CAM[].
 * The scale is the dolly (the lens pushing in); x/y is the drift
 * that keeps it from reading as a plain zoom.
 *
 * The push never releases: each step gains a little more than the
 * last, so the walk accelerates as it goes deeper and arrives at
 * the footer still closing. The drift stays small and alternating —
 * on a flat plate the zoom carries the motion, and a larger offset
 * would walk the artwork's focal point out of frame.
 */
const CAM: Waypoint[] = [
  { scale: 1.0, y: 0, x: 0 }, // hero — the long establishing lens
  { scale: 1.07, y: -10, x: -8 }, // about — eases in
  { scale: 1.15, y: -20, x: 5 }, // projects — deeper still
  { scale: 1.24, y: -31, x: -4 }, // skills — the night lands
  { scale: 1.34, y: -42, x: 4 }, // learning
  { scale: 1.45, y: -53, x: -3 }, // journey
  { scale: 1.56, y: -64, x: -6 }, // contact — deepest, the push holds
];

const CAM_HOME: Waypoint = CAM[0] ?? { scale: 1, y: 0, x: 0 };
const CAM_END: Waypoint =
  CAM[CAM.length - 1] ?? { scale: 1, y: 0, x: 0 };

/**
 * Shared read-out for the layer that owns pointer parallax. Kage
 * fades its hand-held drift out as the walk goes deeper, so depth
 * stays strongest at the top of the page; the scene's own parallax
 * loop reads this to scale its layer depths.
 */
export type KageRigState = { par: number };

/**
 * Drives `layerRef` with the dolly transform. Measures the page's
 * own sections rather than a fixed list, so sub-pages that carry a
 * different number of them still walk the full waypoint range.
 */
export function useKageRig(
  layerRef: RefObject<HTMLElement | null>,
  stateRef?: RefObject<KageRigState | null>
): void {
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const secs = Array.from(
      document.querySelectorAll<HTMLElement>("main > section")
    );
    if (secs.length < 2) return;

    let anchors: number[] = [];
    let maxScroll = 1;

    const vpH = () => window.innerHeight;

    const measure = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - vpH());
      const last = secs.length - 1;
      anchors = secs.map((el, i) => {
        if (i === 0) return 0;
        if (i === last) return maxScroll;
        return clamp(
          el.offsetTop + el.offsetHeight * 0.5 - vpH() * 0.5,
          0,
          maxScroll
        );
      });
      for (let i = 1; i < anchors.length; i++) {
        anchors[i] = Math.max(anchors[i] ?? 0, (anchors[i - 1] ?? 0) + 1);
      }
    };

    /** Kage's progressFor() — a float waypoint index from scroll. */
    const progressFor = (y: number): number => {
      if (y <= (anchors[0] ?? 0)) return 0;
      for (let i = 0; i < anchors.length - 1; i++) {
        const a = anchors[i] ?? 0;
        const b = anchors[i + 1] ?? 0;
        if (y <= b) return i + (y - a) / (b - a);
      }
      return anchors.length - 1;
    };

    measure();

    const last = secs.length - 1;
    const n = CAM.length - 1;

    let smoothProg = 0;
    // Reduced motion skips the opening dolly entirely.
    let intro = reduce ? 1 : 0;
    let tPrev = performance.now();
    // Reassigned every frame so cleanup can actually stop the loop.
    let raf = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - tPrev) / 1000, 0.05);
      tPrev = now;

      const prog = progressFor(window.scrollY);
      smoothProg = reduce ? prog : damp(smoothProg, prog, 5.2, dt);
      if (intro < 1) intro = sat(intro + dt / 2.4);

      // Walk the whole waypoint range however many sections there are,
      // so a short sub-page still travels the full dolly.
      const fp = sat(smoothProg / last) * n;
      const i = clamp(Math.floor(fp), 0, n - 1);
      const e = easeIO(clamp(fp - i, 0, 1));

      const from = CAM[i] ?? CAM_HOME;
      const to = CAM[i + 1] ?? CAM_END;

      let scale = lerp(from.scale, to.scale, e);
      let y = lerp(from.y, to.y, e);
      const x = lerp(from.x, to.x, e);

      // aspectFix(): a tall frame crops a wide-framed dolly, so pull
      // the excess scale and the drift back on narrow viewports.
      const nf = clamp(
        (1.62 - window.innerWidth / window.innerHeight) / 1.05,
        0,
        1
      );
      scale = 1 + (scale - 1) * (1 - nf * 0.45);
      y *= 1 - nf * 0.5;

      // The opening dolly: Kage eases in from further back over 2.4s.
      const io = 1 - intro;
      scale *= 1 - io * 0.1;
      y += io * 8;

      // Parallax decays with depth — strongest at the top of the page.
      if (stateRef) {
        stateRef.current = { par: 1 - smooth(0, 1.6, smoothProg / last) * 0.55 };
      }

      layer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(
        2
      )}px, 0) scale(${scale.toFixed(4)})`;

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    const onResize = () => measure();
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
