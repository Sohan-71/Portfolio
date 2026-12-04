import {
  ArrowUpRight,
  Braces,
  Code2,
  Github,
  Linkedin,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

import {
  GeeksForGeeksMark,
  GitHubMark,
  LeetCodeMark,
  LinkedInMark,
} from "@/components/ui/platform-marks";
import Reveal from "@/components/ui/reveal";
import { SectionTitle } from "@/components/ui/section-title";
import { site } from "@/lib/site";

const ICONS: Record<string, LucideIcon> = {
  leetcode: Code2,
  gfg: Braces,
  github: Github,
  linkedin: Linkedin,
};

/** Full-size brand mark used as each card's background watermark. */
const MARKS: Record<string, typeof LeetCodeMark> = {
  leetcode: LeetCodeMark,
  gfg: GeeksForGeeksMark,
  github: GitHubMark,
  linkedin: LinkedInMark,
};

/**
 * Watermark colors, in one place.
 *
 * Flip `USE_BRAND_WATERMARKS` to `false` for the original monochrome look, or
 * change `MONOCHROME` to retint every card at once. Each entry sets the mark
 * color plus its resting and hover opacity (0.14 = 14%).
 */
const USE_BRAND_WATERMARKS = true;
const MONOCHROME = { color: "#C9ADA7", opacity: 0.07, hoverOpacity: 0.12 };

/**
 * Per-platform hover accents: the card border, its soft glow and the ↗ arrow
 * all take the platform's own colour, so they match the watermark behind.
 * Resting cards stay carbon + neutral border; these only land on hover/focus.
 */
type Accent = { color: string; border: string; glow: string };

const ACCENTS: Record<string, Accent> = {
  leetcode: {
    color: "#FFA116",
    border: "rgba(255, 161, 22, 0.68)",
    glow: "rgba(255, 161, 22, 0.3)",
  },
  gfg: {
    color: "#34D399",
    border: "rgba(52, 211, 153, 0.68)",
    glow: "rgba(52, 211, 153, 0.28)",
  },
  github: {
    color: "#E2E8F0",
    border: "rgba(226, 232, 240, 0.68)",
    glow: "rgba(226, 232, 240, 0.22)",
  },
  linkedin: {
    color: "#38BDF8",
    border: "rgba(56, 189, 248, 0.72)",
    glow: "rgba(56, 189, 248, 0.3)",
  },
};

const DEFAULT_ACCENT: Accent = {
  color: "#6EE7B7",
  border: "rgba(110, 231, 183, 0.68)",
  glow: "rgba(110, 231, 183, 0.28)",
};

type Watermark = { color: string; opacity: number; hoverOpacity: number };

const WATERMARKS: Record<string, Watermark> = {
  leetcode: { color: "#FFA116", opacity: 0.6, hoverOpacity: 0.7 },
  gfg: { color: "#4CAF6E", opacity: 0.6, hoverOpacity: 0.7 },
  github: { color: "#DCE3EC", opacity: 0.6, hoverOpacity: 0.7 },
  linkedin: { color: "#5C9CE6", opacity: 0.6, hoverOpacity: 0.7 },
};

function watermarkFor(id: string): Watermark {
  if (!USE_BRAND_WATERMARKS) return MONOCHROME;
  return WATERMARKS[id] ?? MONOCHROME;
}

export function ProfilesSection(): ReactNode {
  return (
    <section
      id="profiles"
      className="relative flex min-h-svh scroll-mt-24 flex-col justify-center pt-28 pb-20 sm:pt-32 sm:pb-24"
    >
      <div className="mx-auto w-full max-w-300 px-6 sm:px-10">
        <SectionTitle
          align="center"
          lines={[{ text: site.profiles.heading }]}
        />
        <p className="mx-auto mt-4 max-w-[46ch] text-center text-[15px] text-subtitle sm:text-[16px]">
          {site.profiles.subheading}
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {site.profiles.items.map((profile, index) => {
            const Icon = ICONS[profile.id] ?? Code2;
            const Mark = MARKS[profile.id] ?? LeetCodeMark;
            const mark = watermarkFor(profile.id);
            const accent = ACCENTS[profile.id] ?? DEFAULT_ACCENT;
            return (
              <Reveal key={profile.id} delay={index * 0.06}>
                <a
                  href={profile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={
                    {
                      "--card-accent": accent.color,
                      "--card-border": accent.border,
                      "--card-glow": accent.glow,
                    } as CSSProperties
                  }
                  className="focus-ring group relative flex h-full flex-col justify-between gap-8 overflow-hidden rounded-4xl border border-border bg-surface/80 p-7 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-500 hover:border-[color:var(--card-border)] hover:bg-surface-raised/85 hover:shadow-[0_0_44px_-14px_var(--card-glow)] focus-visible:border-[color:var(--card-border)] focus-visible:shadow-[0_0_44px_-14px_var(--card-glow)] sm:p-8"
                >
                  <Mark
                    aria-hidden="true"
                    className="pointer-events-none absolute top-14 right-2 h-24 w-24 rotate-[-8deg] text-[color:var(--mark-color)] opacity-[var(--mark-opacity)] transition-opacity duration-500 select-none group-hover:opacity-[var(--mark-hover-opacity)] sm:top-1/2 sm:right-4 sm:h-36 sm:w-36 sm:-translate-y-1/2"
                    style={
                      {
                        "--mark-color": mark.color,
                        "--mark-opacity": mark.opacity,
                        "--mark-hover-opacity": mark.hoverOpacity,
                      } as CSSProperties
                    }
                  />
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-full border bg-background/40"
                      style={{ color: accent.color, borderColor: accent.border }}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span
                      className="mt-2 text-muted-foreground transition-colors group-hover:text-[color:var(--card-accent)] group-focus-visible:text-[color:var(--card-accent)]"
                      aria-hidden="true"
                    >
                      <ArrowUpRight size={18} />
                    </span>
                  </div>
                  <div className="relative z-10">
                    <h3 className="text-[1.35rem] leading-tight font-medium tracking-[-0.02em] text-ivory sm:text-[1.55rem]">
                      {profile.name}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
                      {profile.focus}
                    </p>
                  </div>
                </a>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
