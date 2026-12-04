import { ArrowUpRight, Award } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

import Reveal from "@/components/ui/reveal";
import { SectionTitle } from "@/components/ui/section-title";
import { site } from "@/lib/site";

/**
 * Issuer hover accents: border, glow and the "View certificate" link take the
 * issuer's own colour. Resting cards stay carbon with a neutral border.
 */
type Accent = { color: string; border: string; glow: string };

const ACCENTS: Record<string, Accent> = {
  "aws-generative-ai-essentials": {
    color: "#FF9900",
    border: "rgba(255, 153, 0, 0.68)",
    glow: "rgba(255, 153, 0, 0.3)",
  },
  "nptel-programming-in-java": {
    color: "#3B82F6",
    border: "rgba(59, 130, 246, 0.68)",
    glow: "rgba(59, 130, 246, 0.28)",
  },
  "google-cloud-intro-gen-ai-studio": {
    color: "#38BDF8",
    border: "rgba(56, 189, 248, 0.68)",
    glow: "rgba(56, 189, 248, 0.28)",
  },
};

const DEFAULT_ACCENT: Accent = {
  color: "#6EE7B7",
  border: "rgba(110, 231, 183, 0.68)",
  glow: "rgba(110, 231, 183, 0.28)",
};

type Watermark = { src?: string; text?: string; color: string };

/**
 * Issuer watermark per certificate, tinted with that organisation's colour.
 * The marks are masked so a single SVG works as a flat, recolorable shape;
 * NPTEL has no public mark, so it gets its wordmark instead.
 */
const WATERMARKS: Record<string, Watermark> = {
  "aws-generative-ai-essentials": { src: "/icons/aws.svg", color: "#FF9900" },
  "nptel-programming-in-java": { text: "NPTEL", color: "#A7F3D0" },
  "google-cloud-intro-gen-ai-studio": {
    src: "/icons/google-cloud.svg",
    color: "#60A5FA",
  },
};

/** One mark, any size: a masked shape when we have a logo, text otherwise. */
function IssuerMark({
  mark,
  className,
}: {
  mark: Watermark;
  className: string;
}) {
  if (!mark.src) {
    return (
      <span className={`block font-bold tracking-[0.12em] ${className}`}>
        {mark.text}
      </span>
    );
  }

  const style: CSSProperties = {
    maskImage: `url('${mark.src}')`,
    maskSize: "contain",
    maskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskImage: `url('${mark.src}')`,
    WebkitMaskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
  };

  return <span className={`block bg-current ${className}`} style={style} />;
}

export function CertificationsSection(): ReactNode {
  return (
    <section
      id="certifications"
      className="relative flex min-h-svh scroll-mt-24 flex-col justify-center pt-28 pb-20 sm:pt-32 sm:pb-24"
    >
      <div className="mx-auto w-full max-w-300 px-6 sm:px-10">
        <SectionTitle
          align="center"
          lines={[{ text: site.certifications.heading }]}
        />
        <p className="mx-auto mt-4 max-w-[46ch] text-center text-[15px] text-subtitle sm:text-[16px]">
          {site.certifications.subheading}
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {site.certifications.items.map((certificate, index) => {
            const watermark = WATERMARKS[certificate.id];
            const accent = ACCENTS[certificate.id] ?? DEFAULT_ACCENT;
            return (
              <Reveal
                key={certificate.id}
                delay={index * 0.06}
                className="h-full"
              >
                <article
                  style={
                    {
                      "--card-accent": accent.color,
                      "--card-border": accent.border,
                      "--card-glow": accent.glow,
                      "--u-link-accent": accent.color,
                    } as CSSProperties
                  }
                  className="group relative flex h-full flex-col justify-between gap-8 overflow-hidden rounded-4xl border border-border bg-surface/80 p-7 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-500 hover:border-[color:var(--card-border)] hover:bg-surface-raised/85 hover:shadow-[0_0_44px_-14px_var(--card-glow)] focus-within:border-[color:var(--card-border)] focus-within:shadow-[0_0_44px_-14px_var(--card-glow)] sm:p-8"
                >
                  {watermark ? (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 bottom-2 rotate-[-8deg] opacity-15 transition-opacity duration-500 select-none group-hover:opacity-20 sm:right-5"
                      style={{ color: watermark.color }}
                    >
                      <IssuerMark
                        mark={watermark}
                        className={
                          watermark.src
                            ? "h-14 w-14"
                            : "flex h-14 w-14 items-center justify-center font-mono text-[0.95rem] tracking-[0.1em]"
                        }
                      />
                    </span>
                  ) : null}

                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-full border bg-background/40"
                      style={{ color: accent.color, borderColor: accent.border }}
                    >
                      <Award size={18} aria-hidden="true" />
                    </span>

                    <div className="mt-1 flex shrink-0 items-center gap-3">
                      <span className="font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
                        {certificate.date}
                      </span>
                    </div>
                  </div>

                  <div className="relative z-10">
                    <p className="font-mono text-[10.5px] tracking-[0.18em] text-lavender uppercase">
                      {certificate.issuer}
                    </p>
                    <h3 className="mt-2 text-[1.2rem] leading-snug font-medium tracking-[-0.02em] text-ivory sm:text-[1.3rem]">
                      {certificate.title}
                    </h3>
                    {certificate.href ? (
                      <a
                        href={certificate.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-ring u-link mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-foreground transition-colors group-hover:text-[color:var(--card-accent)] group-focus-within:text-[color:var(--card-accent)]"
                      >
                        View certificate{" "}
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
