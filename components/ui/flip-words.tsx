"use client";

import { motion, AnimatePresence, type Target } from "motion/react";
import { useEffect, useState } from "react";

import { useReducedMotion } from "@/lib/motion";

/**
 * FlipWords — rotates through a word list, swapping one word for the next.
 *
 * The entrance/exit curves deliberately mirror BlurText, so a flipping
 * word and a statically blurred line (e.g. the hero's "A lot to") share
 * one motion signature: a heavy blur and a long vertical drop easing
 * through a half-blurred midpoint into focus.
 */

export interface FlipWordsProps {
  words: string[];
  /** Ms each word stays on screen before flipping. */
  duration?: number;
  /** Extra classes for the word itself. */
  className?: string;
  /** Seconds for a full enter or exit. Matches BlurText's default. */
  transitionDuration?: number;
}

/** BlurText's `direction: "top"` entrance, reused verbatim. */
type Stage = Record<string, unknown>;

/** Collapse an ordered list of stages into motion's per-property keyframe map. */
const buildKeyframes = (stages: Stage[]): Target => {
  const keys = new Set(stages.flatMap((s) => Object.keys(s)));
  const keyframes: Record<string, unknown[]> = {};
  keys.forEach((k) => {
    keyframes[k] = stages.map((s) => s[k]);
  });
  return keyframes as unknown as Target;
};

const FROM: Stage = { filter: "blur(10px)", opacity: 0, y: -50 };
const MIDDLE: Stage = { filter: "blur(5px)", opacity: 0.5, y: 5 };
const TO: Stage = { filter: "blur(0px)", opacity: 1, y: 0 };

const ENTER = buildKeyframes([FROM, MIDDLE, TO]);
const EXIT = buildKeyframes([TO, MIDDLE, FROM]);

/** BlurText's own easing, so the two effects decelerate identically. */
const EASING = (t: number) => 1 - Math.pow(1 - t, 3);

export function FlipWords({
  words,
  duration = 3000,
  className = "",
  transitionDuration = 0.7,
}: FlipWordsProps) {
  const [currentWord, setCurrentWord] = useState(() => words[0] ?? "");
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWord((prev) => {
        const idx = words.indexOf(prev);
        const next = words[(idx + 1) % words.length];
        return next ?? prev;
      });
    }, duration);
    return () => clearInterval(interval);
  }, [words, duration]);

  // Under reduced motion the word still rotates, but instantly — the
  // flip carries the meaning, not the movement.
  if (reducedMotion) {
    return (
      <span className={`inline-block ${className}`}>{currentWord}</span>
    );
  }

  // No `initial={false}`: the first word must run the same blur entrance
  // as every flip after it, so "learn." lands with the same motion
  // signature as the BlurText line beside it on page load.
  return (
    <AnimatePresence mode="popLayout">
      <motion.span
        key={currentWord}
        initial={FROM as Target}
        animate={ENTER}
        exit={EXIT}
        transition={{
          duration: transitionDuration,
          times: [0, 0.5, 1],
          ease: EASING,
        }}
        className={`inline-block ${className}`}
      >
        {currentWord}
      </motion.span>
    </AnimatePresence>
  );
}
