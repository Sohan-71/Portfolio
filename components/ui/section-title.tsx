"use client";

import BlurText from "@/components/ui/blur-text";
import { cn } from "@/lib/utils";

/**
 * SectionTitle — consistent entrance for section headings.
 *
 * Screen readers get a real (sr-only) h2; sighted users get the words
 * blurring into place via BlurText, one line at a time.
 */

export interface SectionTitleLine {
  text: string;
  /** Extra classes for this line (e.g. accent color). Wins over the default. */
  className?: string;
}

export function SectionTitle({
  lines,
  className = "",
  lineClassName = "text-[2.25rem] leading-[1.1] font-medium tracking-[-0.03em] text-ivory sm:text-[3.25rem] sm:leading-[1.05] lg:text-[3.5rem] lg:leading-[1.02]",
  delay = 90,
  align = "start",
}: {
  lines: SectionTitleLine[];
  className?: string;
  lineClassName?: string;
  /** Stagger between words, ms. */
  delay?: number;
  /** Horizontal alignment. BlurText is a flex row, so this is a justify. */
  align?: "start" | "center";
}) {
  return (
    <>
      <h2 className="sr-only">{lines.map((l) => l.text).join(" ")}</h2>
      <div aria-hidden="true" className={className}>
        {lines.map((line) => (
          <BlurText
            key={line.text}
            text={line.text}
            delay={delay}
            animateBy="words"
            direction="top"
            className={cn(
              "block",
              align === "center" ? "justify-center" : "justify-start",
              lineClassName,
              line.className,
            )}
          />
        ))}
      </div>
    </>
  );
}

/**
 * SectionLabel — the small numbered label ("01 · About") with the same
 * blur-in entrance. Real text in the DOM (no sr-only twin needed).
 */
export function SectionLabel({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  return (
    <div className={cn("section-label", className)}>
      <BlurText
        text={children}
        delay={60}
        animateBy="words"
        direction="top"
        className="block"
      />
    </div>
  );
}
