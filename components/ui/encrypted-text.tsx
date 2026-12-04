"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/**
 * EncryptedText — React Bits. Text appears as a scrambling cipher that
 * resolves character-by-character when scrolled into view. TypeScript
 * adaptation; no dependencies beyond React.
 */

const CHARSET = "!@#$%^&*()_+-=[]{};':\",./<>?~`|";

export interface EncryptedTextProps {
  /** The final, revealed text. */
  text: string;
  /** Class applied to the still-scrambled characters. */
  encryptedClassName?: string;
  /** Class applied to characters that have resolved. */
  revealedClassName?: string;
  /** Delay (ms) between each character's reveal. */
  revealDelayMs?: number;
  /** Extra classes for the wrapping element. */
  className?: string;
  /** Pause (ms) before the scramble starts once visible. */
  startDelayMs?: number;
  /** Play only once; re-arming requires a remount. Default true. */
  playOnce?: boolean;
}

export function EncryptedText({
  text,
  encryptedClassName = "",
  revealedClassName = "",
  revealDelayMs = 30,
  className = "",
  startDelayMs = 0,
  playOnce = true,
}: EncryptedTextProps) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  /** Index of the last character that has resolved to its final glyph. */
  const [revealedCount, setRevealedCount] = useState(0);
  /** Ticks upward to churn the cipher glyphs; null when idle. */
  const [tick, setTick] = useState<number | null>(null);

  const target = useMemo(() => Array.from(text), [text]);

  // Glyphs shown for still-encrypted positions. Derived, not stored:
  // recomputed from `tick` each render so the cipher churns, and stable
  // between ticks so SSR/hydration and hidden state render one cipher.
  const display = useMemo(() => {
    const seed = tick ?? 0;
    return target.map((char, i) => {
      if (char === " ") return " ";
      // Deterministic per (character, seed): no setState churn needed.
      const h = Math.sin(seed * 99.7 + i * 31.4) * 43758.5453;
      return CHARSET[Math.floor((h - Math.floor(h)) * CHARSET.length)];
    });
  }, [target, tick]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          setVisible(true);
          if (playOnce) observer.disconnect();
        } else if (!playOnce) {
          setVisible(false);
          setRevealedCount(0);
          setTick(null);
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [playOnce]);

  useEffect(() => {
    if (!visible) return;

    let frame = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];

    timers.push(
      setTimeout(() => {
        const tickLoop = () => {
          setTick(Math.random());
          frame = requestAnimationFrame(tickLoop);
        };
        frame = requestAnimationFrame(tickLoop);

        target.forEach((_, i) => {
          timers.push(
            setTimeout(() => {
              setRevealedCount(i + 1);
              if (i === target.length - 1) cancelAnimationFrame(frame);
            }, i * revealDelayMs),
          );
        });
      }, startDelayMs),
    );

    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(frame);
    };
  }, [visible, target, revealDelayMs, startDelayMs]);

  return (
    <span ref={containerRef} className={className} aria-label={text}>
      {target.map((char, i) => {
        const revealed = i < revealedCount;
        const glyph = revealed ? char : display[i] ?? "?";
        return (
          <span
            key={`${char}-${i}`}
            aria-hidden="true"
            className={revealed ? revealedClassName : encryptedClassName}
          >
            {glyph}
          </span>
        );
      })}
    </span>
  );
}
