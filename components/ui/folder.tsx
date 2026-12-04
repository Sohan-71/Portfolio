"use client";

import { motion, type MotionStyle, type Transition } from "motion/react";
import type { CSSProperties, ReactNode } from "react";

import { EASE } from "@/lib/ease";

/**
 * Folder — a physical-looking file folder that opens when `open` flips true.
 *
 * Presentational only: interaction (click, keyboard) and the idle float live
 * with the caller. Layers, back to front:
 *   1. back panel + tab
 *   2. paper sheets that rise out of the pocket when open
 *   3. front flap hinged at the bottom edge, swinging back on open
 */

const FLAP_TRANSITION: Transition = { duration: 0.7, ease: EASE };
const PAPER_TRANSITION: Transition = { duration: 0.55, ease: EASE };

export function Folder({
  open,
  color = "#A89BFF",
  size = 1,
  animated = true,
  className = "",
  children,
}: {
  open: boolean;
  /** Folder body colour (the site lavender by default). */
  color?: string;
  /** Multiplier on the base 260×190 box. */
  size?: number;
  /** False → near-instant state changes (prefers-reduced-motion). */
  animated?: boolean;
  className?: string;
  /** Optional content tucked into the folder pocket (e.g. a peeking card). */
  children?: ReactNode;
}): ReactNode {
  const flapTransition = animated ? FLAP_TRANSITION : { duration: 0 };
  const paperTransition = animated ? PAPER_TRANSITION : { duration: 0 };

  const backStyle: CSSProperties = {
    background: `color-mix(in oklab, ${color} 78%, #0b1020)`,
  };
  const flapStyle: MotionStyle = {
    background: `linear-gradient(160deg, ${color} 0%, color-mix(in oklab, ${color} 82%, #0b1020) 100%)`,
  };

  return (
    <div
      className={`relative ${className}`}
      style={{
        width: 260 * size,
        height: 190 * size,
        perspective: 1400,
      }}
      aria-hidden="true"
    >
      {/* Ground shadow */}
      <div
        className="absolute left-1/2 -translate-x-1/2 rounded-[100%] blur-2xl"
        style={{
          bottom: -14 * size,
          width: "78%",
          height: 26 * size,
          background: "rgba(5, 8, 20, 0.55)",
        }}
      />

      {/* Back panel + tab */}
      <div
        className="absolute inset-0 rounded-[18px] shadow-[0_24px_60px_-24px_rgba(5,8,20,0.9)]"
        style={backStyle}
      >
        <div
          className="absolute bottom-full left-0 h-[26px] w-[46%] rounded-t-[14px]"
          style={backStyle}
        />
      </div>

      {/* Papers inside the pocket */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-[10px] border border-[rgba(11,16,32,0.12)]"
          style={{
            left: `${7 + i * 2}%`,
            right: `${9 - i * 2}%`,
            top: "14%",
            bottom: "6%",
            background: `rgba(245, 239, 230, ${0.78 + i * 0.07})`,
            zIndex: 1 + i,
          }}
          initial={false}
          animate={
            open
              ? { y: -(16 - i * 5) * size, rotate: [-2 + i * 2.5, -2 + i * 2.5] }
              : { y: 0, rotate: -2 + i * 2.5 }
          }
          transition={{ ...paperTransition, delay: animated && open ? 0.12 + i * 0.08 : 0 }}
        >
          {i === 2 ? children : null}
        </motion.div>
      ))}

      {/* Front flap — hinged at the bottom edge, swings back on open */}
      <motion.div
        className="absolute inset-0 rounded-[18px]"
        style={{
          transformOrigin: "50% 100%",
          transformStyle: "preserve-3d",
          zIndex: 4,
          ...flapStyle,
          boxShadow: "0 18px 40px -18px rgba(5, 8, 20, 0.7)",
        }}
        initial={false}
        animate={{ rotateX: open ? -168 : 0 }}
        transition={flapTransition}
      >
        {/* Inner lip visible when the flap swings back */}
        <div
          className="absolute inset-x-0 bottom-0 h-[10px] rounded-b-[18px]"
          style={{ background: "rgba(11, 16, 32, 0.25)" }}
        />
      </motion.div>
    </div>
  );
}
