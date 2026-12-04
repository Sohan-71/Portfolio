"use client";

import { useState, type ReactNode } from "react";

import CircularCarousel from "@/components/ui/circular-carousel";
import Reveal from "@/components/ui/reveal";
import { SectionTitle } from "@/components/ui/section-title";
import { site } from "@/lib/site";

/** skillicons.dev slug per skill node id. */
const ICONS: Record<string, string> = {
  java: "java",
  cpp: "cpp",
  python: "python",
  js: "js",
  reactnative: "reactnative",
  nextjs: "nextjs",
  node: "nodejs",
  apis: "flutter",
  git: "git",
  aiml: "tensorflow",
  sql: "mysql",
  fastapi: "fastapi",
  mongodb: "mongodb",
};

/**
 * skillicons.dev has no React Native, LangChain, FAISS, or Gemini entry: it
 * answers 200 with an SVG whose glyph is literally `undefined`, which renders
 * as an empty circle. Serve those from local assets instead.
 */
const LOCAL_ICONS: Record<string, string> = {
  reactnative: "/icons/react-native.svg",
  langchain: "/icons/langchain.svg",
  faiss: "/icons/faiss.svg",
  gemini: "/icons/gemini.svg",
};

function iconSrc(id: string) {
  return LOCAL_ICONS[id] ?? `https://skillicons.dev/icons?i=${ICONS[id] ?? "code"}`;
}

function skillCarouselItems() {
  return site.skills.nodes.map((node) => ({
    src: iconSrc(node.id),
    alt: node.label,
    title: node.label,
    subtitle: node.note,
  }));
}

/**
 * Technology orbit. Icon tiles with names beneath, drifting on a ring.
 * Hovering a tile (or focusing it) reveals its note under the orbit.
 */
export function SkillsSection(): ReactNode {
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const items = skillCarouselItems();
  const focused =
    site.skills.nodes.find((n) => n.label === hoveredLabel) ??
    site.skills.nodes[activeIndex] ??
    site.skills.nodes[0];

  return (
    <section
      id="skills"
      className="relative flex min-h-svh scroll-mt-24 flex-col justify-center pt-24 pb-16 sm:pt-28 sm:pb-20"
    >
      {/* `w-full` is required: inside a flex column an `mx-auto` child stops
          stretching, which would shrink the orbit to its content width. */}
      <div className="mx-auto w-full max-w-300 px-6 sm:px-10">
        <SectionTitle align="center" lines={[{ text: site.skills.heading }]} />
        <p className="mx-auto mt-4 max-w-[46ch] text-center text-[15px] text-subtitle sm:text-[16px]">
          {site.skills.subheading}
        </p>

        {/* Negative top margin reclaims the empty upper half of the
            orbit's box, so the ring sits close under the subtext. */}
        <Reveal delay={0.16} className="-mt-12 sm:-mt-16">
          <div
            className="relative h-[280px] w-full sm:h-[320px]"
            style={{ perspective: 2420 }}
          >
            <CircularCarousel
              items={items}
              preset="orbit"
              intro="none"
              // The tilted front arc dips below the stage box; let it paint
              // out instead of being sliced flat along the bottom edge.
              overflow="visible"
              cardWidth={100}
              aspectRatio={0.82}
              speed={8}
              gap={12}
              tilt={-13}
              curve={0}
              perspective={2420}
              autoplay="drift"
              interval={3}
              direction="left"
              momentum={0.8}
              snap
              pauseOnHover
              focusOnClick
              draggable
              parallax={0.34}
              stretch={0.27}
              fadeColor="#0B1020"
              depthFade={0.55}
              innerShade={0.35}
              cornerRadius={999}
              onChange={setActiveIndex}
              renderCard={(item) => (
                <div
                  onMouseEnter={() => setHoveredLabel(item.title ?? null)}
                  onMouseLeave={() => setHoveredLabel(null)}
                  className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-full border border-border bg-surface/85 py-3 shadow-[0_10px_28px_-12px_rgba(0,0,0,0.85)] backdrop-blur-md"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="h-[46px] w-[46px] shrink-0 object-contain [-webkit-user-drag:none]"
                  />
                  <span                     className="max-w-full truncate px-2 text-[12px] font-semibold tracking-tight text-foreground">
                    {item.title}
                  </span>
                </div>
              )}
            />
          </div>
        </Reveal>

        <div
          aria-live="polite"
          className="relative z-20 mt-16 flex min-h-[54px] justify-center text-center sm:mt-20"
        >
          {focused ? (
            <div
              key={focused.id}
              className="fade-swap relative z-20 max-w-[52ch] rounded-2xl border border-border bg-surface px-6 py-4 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.95)] sm:px-8"
            >
              <p className="text-[15px] font-semibold tracking-[0.1em] text-lavender-hi uppercase sm:text-base">
                {focused.label}
              </p>
              <p className="mx-auto mt-2 max-w-[46ch] text-[15px] leading-[1.6] text-subtitle sm:text-[16.5px]">
                {focused.note}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
