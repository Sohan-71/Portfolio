"use client";

import { gsap } from "gsap";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { GSAP_EASE } from "@/lib/ease";

/**
 * SplitText — React Bits. Splits text into words/chars and animates
 * each in with a stagger once the text scrolls into view, powered by
 * GSAP (already in the project). TypeScript adaptation of the original.
 */

type SplitType = "chars" | "words";

export interface SplitTextProps {
  text: string;
  className?: string;
  /** Delay (ms) between each letter/word in the stagger. */
  delay?: number;
  /** Duration (s) of each letter/word's animation. */
  duration?: number;
  ease?: gsap.TweenVars["ease"];
  splitType?: SplitType;
  /** Starting state per char/word. */
  from?: gsap.TweenVars;
  /** End state per char/word. */
  to?: gsap.TweenVars;
  /** IntersectionObserver threshold before the animation starts. */
  threshold?: number;
  /** rootMargin for the observer. */
  rootMargin?: string;
  /** Text alignment applied to the wrapper. */
  textAlign?: CSSProperties["textAlign"];
  /** Fires when the last char/word finishes animating. */
  onLetterAnimationComplete?: () => void;
}

export default function SplitText({
  text,
  className = "",
  delay = 100,
  duration = 1,
  ease = GSAP_EASE,
  splitType = "chars",
  from = { opacity: 0, y: 40 },
  to = { opacity: 1, y: 0 },
  threshold = 0.1,
  rootMargin = "0px",
  textAlign = "center",
  onLetterAnimationComplete,
}: SplitTextProps) {
  const rootRef = useRef<HTMLParagraphElement>(null);
  const [inView, setInView] = useState(false);

  // Start the timeline only when the text becomes visible.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  useEffect(() => {
    if (!inView) return;
    const el = rootRef.current;
    if (!el) return;

    const items = el.querySelectorAll<HTMLElement>("[data-split-item]");
    if (items.length === 0) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(items, { opacity: 1, y: 0, x: 0 });
      onLetterAnimationComplete?.();
      return;
    }

    const tween = gsap.fromTo(items, { ...from }, {
      ...to,
      duration,
      ease,
      stagger: delay / 1000,
      onComplete: () => onLetterAnimationComplete?.(),
    });

    return () => {
      tween.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, text, delay, duration, ease]);

  const words = text.split(" ");

  return (
    <p ref={rootRef} className={className} style={{ textAlign }} aria-label={text}>
      {splitType === "words"
        ? words.map((word, i) => (
            <span
              key={`${word}-${i}`}
              data-split-item
              aria-hidden="true"
              className="inline-block will-change-[transform,opacity]"
            >
              {word}
              {i < words.length - 1 ? "\u00A0" : ""}
            </span>
          ))
        : words.map((word, i) => (
            // Chars are grouped per word so lines only break at spaces,
            // never in the middle of a word.
            <Fragment key={`${word}-${i}`}>
              <span className="inline-block whitespace-nowrap">
                {Array.from(word).map((char, j) => (
                  <span
                    key={`${char}-${j}`}
                    data-split-item
                    aria-hidden="true"
                    className="inline-block will-change-[transform,opacity]"
                  >
                    {char}
                  </span>
                ))}
              </span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          ))}
    </p>
  );
}
