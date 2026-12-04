"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";

/**
 * Spotlight beam for the night chapters (Aceternity pattern, regraded
 * to the site palette). Two opacity owners, strictly separated:
 *   - outer `[data-scene="spotlight"]` — scroll-driven fade (SceneStage)
 *   - inner element — a slow breathing loop, skipped under reduced motion
 */
export default function Spotlight(): ReactNode {
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tween = gsap.to(el, {
      opacity: 0.7,
      duration: 7,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });
    return () => {
      tween.kill();
    };
  }, []);

  return (
    <div className="scene-spotlight" data-scene="spotlight">
      <div ref={innerRef} className="scene-spotlight__inner">
        <svg
          className="scene-spotlight__beam"
          viewBox="0 0 640 800"
          fill="none"
          preserveAspectRatio="xMidYMin slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="spot-outer" x1="60" y1="0" x2="480" y2="780" gradientUnits="userSpaceOnUse">
              <stop stopColor="#8296C7" stopOpacity="0.30" />
              <stop offset="0.45" stopColor="#AAB4AD" stopOpacity="0.12" />
              <stop offset="1" stopColor="#AAB4AD" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="spot-core" x1="100" y1="0" x2="360" y2="640" gradientUnits="userSpaceOnUse">
              <stop stopColor="#8296C7" stopOpacity="0.4" />
              <stop offset="1" stopColor="#8296C7" stopOpacity="0" />
            </linearGradient>
            <filter id="spot-blur" x="-40%" y="-20%" width="180%" height="150%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>
          <g filter="url(#spot-blur)">
            {/* Beam apex at the top-left corner, widening down-right */}
            <path d="M-20 -20 L240 -20 L640 760 L300 800 Z" fill="url(#spot-outer)" />
            <path d="M60 -20 L170 -20 L440 640 L310 620 Z" fill="url(#spot-core)" />
          </g>
        </svg>
      </div>
    </div>
  );
}
