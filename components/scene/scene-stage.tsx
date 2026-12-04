"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import Atmosphere from "./atmosphere";
import ForegroundPlanes from "./foreground-planes";
import { Spotlight } from "@/components/ui/spotlight";
import { useKageRig, type KageRigState } from "./use-kage-rig";

/**
 * City windows — small lights over the skyline region of the artwork
 * (right side, below the horizon). Each fades on as evening arrives.
 */
const CITY_LIGHTS: [number, number, number][] = [
  // x%, y%, size(px) — matched to the painted skyline (right fifth of frame)
  [79, 56, 1.6], [82, 59, 1.2], [85, 55, 1.8], [88, 60, 1.2],
  [91, 57, 1.6], [94, 61, 1.2], [96, 58, 1.8], [81, 64, 1.2],
  [86, 66, 1.4], [90, 68, 1.6], [94, 67, 1.2], [97, 64, 1.6],
  [84, 72, 1.2], [89, 74, 1.4], [93, 73, 1.2], [96, 78, 1.6],
];

/**
 * Sparse warm stars for the upper sky. Positions are percentages so
 * they hold across viewports; each has its own delay so the twinkle
 * never falls into a visible rhythm.
 */
const STARS: [number, number, number, number][] = [
  // x%, y%, size(px), delay(s)
  [22, 12, 1.5, 0], [34, 7, 1.2, 1.4], [47, 15, 1.6, 2.6],
  [58, 9, 1.3, 0.8], [66, 18, 1.5, 3.4], [74, 6, 1.2, 1.9],
  [81, 13, 1.4, 2.2], [88, 9, 1.3, 4.1], [29, 21, 1.2, 3.1],
  [52, 24, 1.4, 5.0], [70, 26, 1.2, 1.1], [43, 4, 1.3, 4.6],
];

/**
 * The single cinematic environment behind the whole page.
 *
 * Scroll deepens the evening (night art + wash + city windows waking)
 * while a rAF loop applies lerped mouse parallax per layer, and GSAP
 * drives the slow "living illustration" motion — breathing artwork,
 * sunset glow, drifting haze. Everything here is decorative — content
 * lives in the sections above it.
 */
export default function SceneStage(): ReactNode {
  const rootRef = useRef<HTMLDivElement>(null);
  const tintRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  // The dolly wrapper — the rig owns this transform outright, which is
  // why it sits outside breathRef (GSAP) and artRef (pointer parallax).
  const rigRef = useRef<HTMLDivElement>(null);
  const rigStateRef = useRef<KageRigState | null>(null);
  const nightRef = useRef<HTMLDivElement>(null);
  const nightArtRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const cityRef = useRef<HTMLDivElement>(null);
  const breathRef = useRef<HTMLDivElement>(null);

  // Parallax layer refs
  const hazeLayerRef = useRef<HTMLDivElement>(null);
  const sunLayerRef = useRef<HTMLDivElement>(null);

  // Scroll-driven dolly through the scene — Kage's camera rig in 2-D.
  useKageRig(rigRef, rigStateRef);

  // Motion refs (GSAP-owned transforms; parallax never touches these)
  const hazeDriftRef = useRef<HTMLDivElement>(null);
  const sunDiscRef = useRef<HTMLDivElement>(null);
  const sunFadeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isMobile = window.matchMedia("(max-width: 768px)").matches;

    // Section elements for scroll triggers. Element references (not
    // selector strings) bypass gsap.context scoping — #skills lives
    // outside this component's root.
    const skillsEl = document.getElementById("skills");

    const ctx = gsap.context(() => {
      // --- Time of day: sunset holds until "Everything connects",
      //     then the night art crossfades in through Skills → Journey ---
      gsap.to(nightArtRef.current, {
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: skillsEl,
          start: "top 80%",
          end: "top 15%",
          scrub: 1.6,
        },
      });

      // --- Gentle atmospheric wash on top of the night art ---
      gsap.to(nightRef.current, {
        opacity: 0.38,
        ease: "none",
        scrollTrigger: {
          trigger: skillsEl,
          start: "top 90%",
          end: "bottom 60%",
          scrub: 1.2,
        },
      });

      // --- Spotlight: starts from the top-left as the moon arises.
      //     Leans in early (just before the night art) and reveals fully
      //     across the whole Skills → Journey stretch. Scroll owns the
      //     wrapper's opacity; the component's own entrance animation
      //     (animate-spotlight) plays once on mount. Peak opacity is high
      //     and the halo shares the timing so the light source reads. ---
      gsap.fromTo(
        spotlightRef.current,
        { opacity: 0 },
        {
          opacity: 0.9,
          ease: "none",
          scrollTrigger: {
            trigger: skillsEl,
            start: "top 85%",
            end: "bottom 25%",
            scrub: 1.6,
          },
        },
      );

      // Moon-glow halo at the beam's apex — rises with the moon.
      gsap.fromTo(
        haloRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: skillsEl,
            start: "top 82%",
            end: "bottom 40%",
            scrub: 1.6,
          },
        },
      );

      // City windows wake as the night art arrives.
      gsap.to(cityRef.current, {
        opacity: 0.85,
        ease: "none",
        scrollTrigger: {
          trigger: skillsEl,
          start: "top 70%",
          end: "bottom 40%",
          scrub: 1.4,
        },
      });

      if (!reduceMotion) {
        // --- Living illustration: ultra-slow scale/position breath ---
        gsap.to(breathRef.current, {
          scale: 1.035,
          xPercent: -0.5,
          yPercent: -0.8,
          duration: 26,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });

        // --- Living sunset: a quiet breath in the glow ---
        gsap.to(sunDiscRef.current, {
          scale: 1.07,
          opacity: 0.6,
          duration: 11,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });

        // --- The warm glow hands off as the night art fades in ---
        // (fades the WRAPPER; the breathing tween owns the disc itself)
        gsap.to(sunFadeRef.current, {
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: skillsEl,
            start: "top 78%",
            end: "top 18%",
            scrub: 1.4,
          },
        });

        // --- Cloud haze: glacial drift, one circuit every 60s ---
        gsap.fromTo(
          hazeDriftRef.current,
          { xPercent: -2.5 },
          {
            xPercent: 2.5,
            duration: 60,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
          },
        );
      }
    }, root);

    // --- Mouse parallax: lerped, per-layer depth (desktop only) ---
    let targetX = 0;
    let targetY = 0;
    let raf = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2; // -1..1
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    type AnyRef = { current: { style: CSSStyleDeclaration } | null };
    const LAYERS: [AnyRef, number][] = [
      [tintRef, 1.5],
      [hazeLayerRef, 3],
      [artRef, 5],
      [sunLayerRef, 4],
    ];

    const tick = () => {
      // Kage fades its hand-held drift out as the walk goes deeper, so
      // the parallax reads strongest at the top of the page.
      const par = rigStateRef.current?.par ?? 1;
      for (const [ref, depth] of LAYERS) {
        const el = ref.current;
        if (el) {
          const d = depth * par;
          el.style.transform = `translate3d(${(-targetX * d).toFixed(2)}px, ${(-targetY * d * 0.6).toFixed(2)}px, 0)`;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    if (!reduceMotion && !isMobile) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      raf = requestAnimationFrame(tick);
    }

    return () => {
      ctx.revert();
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={rootRef} className="scene-stage" aria-hidden="true">
      {/* Color unification wash (light touch — the art already carries the palette) */}
      <div ref={tintRef} className="scene-layer scene-tint opacity-60" />

      {/* Colour depth: a lavender wash in the upper sky and a warm
          amber pool over the distant city. Both sit between the haze
          and the artwork so they grade the art rather than sit on it. */}
      <div className="scene-layer scene-lavender-sky" />
      <div className="scene-layer scene-amber-city" />

      {/* Sparse warm stars, kept to the upper third where the night
          art has room for them. */}
      <div className="scene-layer">
        {STARS.map(([x, y, s, d], i) => (
          <span
            key={i}
            className="scene-star"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: s,
              height: s,
              animationDelay: `${d}s`,
            }}
          />
        ))}
      </div>

      {/* Cloud haze above the artwork */}
      <div ref={hazeLayerRef} className="scene-layer">
        <div ref={hazeDriftRef} className="scene-haze" />
      </div>

      {/* The living artwork. The rig wrapper carries the overscan and the
          dolly's transform-origin, so the breath tween below only ever
          owns its own scale. */}
      <div ref={rigRef} className="scene-rig">
        <div ref={breathRef} className="scene-layer">
          <div ref={artRef} className="scene-layer scene-art" />
          <div ref={nightArtRef} className="scene-layer scene-art--night" data-scene="night-art" />
        </div>
      </div>

      {/* Depth staging in the gutters. Placed directly over the plate so
          the night wash, melt scrim, vignette and grain all grade them
          with the rest of the scene — and always behind the content. */}
      <ForegroundPlanes />

      {/* Sunset glow seated on the painted sun — fades out as the night
          art crossfades in, so the warm light hands off gracefully. */}
      <div ref={sunLayerRef} className="scene-layer">
        <div ref={sunFadeRef} className="scene-layer" data-scene="sun-disc">
          <div ref={sunDiscRef} className="scene-sun" />
        </div>
      </div>

      {/* A few windows flicker on early, while the hero is on screen */}
      <div className="scene-layer">
        <span
          className="city-flicker"
          style={{ left: "84.6%", top: "56.2%", width: 2, height: 2 }}
        />
        <span
          className="city-flicker"
          style={{
            left: "90.8%",
            top: "57.4%",
            width: 2,
            height: 2,
            animationDelay: "5s",
          }}
        />
        <span
          className="city-flicker"
          style={{
            left: "96.4%",
            top: "58.6%",
            width: 1.5,
            height: 1.5,
            animationDelay: "10s",
          }}
        />
      </div>

      {/* Evening arriving — scrubbed by scroll */}
      <div ref={nightRef} className="scene-layer scene-night" />

      {/* City windows waking up */}
      <div ref={cityRef} className="scene-layer">
        {CITY_LIGHTS.map(([x, y, s], i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: s,
              height: s,
              borderRadius: "9999px",
              background: "rgba(229, 181, 103, 0.78)",
              boxShadow: "0 0 6px 1px rgba(229, 181, 103, 0.26)",
            }}
          />
        ))}
      </div>

      {/* Spotlight over the night sky (Aceternity pattern, regraded to
          the site palette) + atmospheric dust */}
      <div className="scene-layer">
        <div ref={spotlightRef} className="scene-layer scene-spotlight-host">
          <div ref={haloRef} className="scene-moon-halo" aria-hidden="true" />
          <Spotlight
            className="-top-40 left-0 md:-top-20 md:left-60 lg:w-[105%]"
            fill="#8296C7"
          />
        </div>
        <Atmosphere />
      </div>

      {/* Legibility + film atmosphere */}
      <div className="scene-layer scene-melt" />
      <div className="scene-layer scene-vignette" />
      <div className="scene-layer scene-grain" />
    </div>
  );
}
