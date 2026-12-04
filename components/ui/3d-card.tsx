"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { HTMLMotionProps } from "motion/react";
import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Card3D — minimal 3D tilt primitives (CardContainer / CardBody / CardItem).
 *
 * CardContainer tracks the pointer and tilts the card toward the cursor
 * (±MAX_TILT degrees) with spring smoothing; CardItem layers content on the
 * Z axis so a card reads as stacked physical sheets. Tilt is skipped when
 * `interactive` is false (touch devices / prefers-reduced-motion).
 */

const MAX_TILT = 8;

export function CardContainer({
  children,
  className,
  containerClassName,
  interactive = true,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  /** False → no pointer tilt (touch / reduced motion). */
  interactive?: boolean;
} & Omit<HTMLMotionProps<"div">, "children" | "className">) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 160, damping: 22, mass: 0.6 });
  const sry = useSpring(ry, { stiffness: 160, damping: 22, mass: 0.6 });

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!interactive) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    // Tilt toward the cursor, capped at ±MAX_TILT.
    rx.set(-py * MAX_TILT * 2);
    ry.set(px * MAX_TILT * 2);
  }

  function onLeave() {
    rx.set(0);
    ry.set(0);
  }

  return (
    <div className={cn("relative [perspective:1200px]", containerClassName)}>
      <motion.div
        {...rest}
        onMouseMove={interactive ? onMove : undefined}
        onMouseLeave={interactive ? onLeave : undefined}
        style={{ rotateX: srx, rotateY: sry, transformPerspective: 1200, transformStyle: "preserve-3d" }}
        className={cn("pc3d-card [transform-style:preserve-3d]", className)}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function CardBody({
  className,
  children,
  ...rest
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div className={cn("[transform-style:preserve-3d]", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardItem({
  children,
  className,
  /** Z offset in px — the physical lift of this layer. */
  translateZ = 0,
  /** Optional Z offset applied while the parent card is hovered/focused. */
  hoverTranslateZ,
  style,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  translateZ?: number;
  hoverTranslateZ?: number;
  style?: CSSProperties;
} & ComponentPropsWithoutRef<"div">) {
  const vars = {
    "--pc-z": `${translateZ}px`,
    ...(hoverTranslateZ !== undefined
      ? { "--pc-z-hover": `${hoverTranslateZ}px` }
      : {}),
  } as CSSProperties;

  return (
    <div
      className={cn(
        "pc3d-item",
        hoverTranslateZ !== undefined && "pc3d-item--forward",
        className,
      )}
      style={{ ...vars, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}
