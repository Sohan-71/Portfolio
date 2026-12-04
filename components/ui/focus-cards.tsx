"use client";

import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface FocusCardItem {
  id: string;
  /** Side index shown on the card, e.g. "01". */
  index: string;
  title: string;
  /** One-line context shown under the title. */
  summary: string;
  /** Artwork for the card face (kept photo-free — CSS visuals only). */
  visual: ReactNode;
  /** Shared layout id so the card morphs into the details modal. */
  layoutId: string;
  /** Shared layout id for the title line. */
  titleLayoutId: string;
  onSelect: () => void;
}

/**
 * FocusCards — a grid of editorial cards where the hovered card stays sharp
 * and the rest fall back. Clicking a card hands off to the caller (the
 * projects section opens its details modal from here).
 */
export function FocusCards({ items }: { items: FocusCardItem[] }): ReactNode {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div
      className={cn(
        "grid gap-5 sm:grid-cols-2",
        // Three columns only when a third card actually exists to fill one.
        items.length > 2 && "lg:grid-cols-3",
      )}
    >
      {items.map((item) => {
        const dimmed = hovered !== null && hovered !== item.id;

        return (
          <motion.article
            key={item.id}
            layoutId={item.layoutId}
            className="group h-full"
          >
            <button
              type="button"
              onClick={item.onSelect}
              onMouseEnter={() => setHovered(item.id)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(item.id)}
              onBlur={() => setHovered(null)}
              aria-haspopup="dialog"
              className={cn(
                "focus-ring relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-4xl border border-border bg-surface/85 text-left backdrop-blur-md",
                "transition-[filter,opacity,border-color] duration-500 hover:border-lavender/60",
                dimmed ? "opacity-60 blur-[2px]" : "opacity-100",
              )}
            >
              <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                {item.visual}
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-[#0B1020]/60 to-[#0B1020]/5"
              />

              {/* Index pills stay sage mint; only the artwork-side accents go blue. */}
              <span className="absolute top-5 left-5 rounded-full border border-lavender/30 bg-lavender/10 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.2em] text-lavender backdrop-blur-sm">
                {item.index}
              </span>
              <span
                aria-hidden="true"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background/60 text-foreground/70 backdrop-blur-sm transition-colors group-hover:border-lavender/60 group-hover:text-lavender"
              >
                <ArrowUpRight size={15} />
              </span>

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <motion.h3
                  layoutId={item.titleLayoutId}
                  className="text-[1.3rem] leading-[1.15] font-medium tracking-[-0.025em] text-ivory sm:text-[1.45rem]"
                >
                  {item.title}
                </motion.h3>
                <p className="mt-1.5 max-w-[38ch] text-[13.5px] leading-relaxed text-muted-foreground">
                  {item.summary}
                </p>
              </div>
            </button>
          </motion.article>
        );
      })}
    </div>
  );
}
