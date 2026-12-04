"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { GSAP_EASE } from "@/lib/ease";

interface RevealProps {
  children: ReactNode;
  as?: "div" | "h2" | "h3" | "p" | "span" | "li";
  delay?: number;
  y?: number;
  className?: string;
}

/** Fades content up into view once, when it enters the viewport. */
export default function Reveal({
  children,
  as = "div",
  delay = 0,
  y = 28,
  className,
}: RevealProps) {
  // Polymorphic tag is cast to div for JSX; the ref matches that cast.
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.opacity = "1";
      el.style.transform = "none";
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    const tween = gsap.fromTo(
      el,
      { opacity: 0, y },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        delay,
        ease: GSAP_EASE,
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [delay, y]);

  const Tag = as as "div";
  return (
    <Tag
      ref={ref}
      className={className}
      style={{ opacity: 0, transform: `translateY(${y}px)` }}
    >
      {children}
    </Tag>
  );
}
