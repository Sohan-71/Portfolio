import type { ReactNode } from "react";

import FoldText from "@/components/ui/fold-text";
import ShinyText from "@/components/ui/shiny-text";
import { site } from "@/lib/site";

export function HeroSection(): ReactNode {
  return (
    <section
      id="home"
      className="relative flex min-h-svh scroll-mt-24 items-center"
    >
      {/* Narrow crops drop the character right behind the copy, so the
          type gets a soft band to sit on there. The fade is long enough
          to read as atmosphere rather than a panel. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 lg:hidden"
        style={{
          background:
            "linear-gradient(to bottom, rgba(11,16,18,0) 28%, rgba(11,16,18,0.7) 46%, rgba(11,16,18,0.7) 66%, rgba(11,16,18,0) 84%)",
        }}
      />
      <div className="relative mx-auto w-full max-w-340 px-6 pt-28 pb-20 sm:px-10">
        {/* Left-aligned in the negative space, nudged below the optical
            centre so it balances against the character rather than
            competing with it. */}
        <div className="max-w-[560px] md:translate-y-[4vh]">
          {/* Greeting, name and intro fold into place as one lockup. */}
          <p className="mb-2 font-semibold text-subtitle">
            <FoldText
              text={site.hero.greeting}
              splitBy="char"
              foldStyle="paper"
              hinge="top"
              trigger="mount"
              duration={0.6}
              stagger={0.03}
              fontSize="clamp(1.125rem,1.5vw,1.25rem)"
              fontWeight={600}
              color="#CBD5E1"
              style={{ letterSpacing: "0.02em" }}
            />
          </p>
          {/* The name keeps its off-white face; the sweep is the site's
              sage mint so the glint actually reads at this size. */}
          <h1 className="text-[clamp(2.5rem,5vw,4.5rem)] leading-[1.1] font-bold tracking-normal text-ivory">
            <ShinyText
              text={site.hero.name}
              color="#F3F4F6"
              shineColor="#6EE7B7"
              speed={2.4}
              delay={2.4}
              angle={100}
              shineWidth={30}
              softness={0.6}
              bands={1}
              easing="smooth"
              direction="left"
              trigger="loop"
              pauseOnHover
            />
          </h1>

          <p className="mt-6 max-w-[420px] text-[0.9375rem] leading-[1.7] text-subtitle sm:text-base">
            {site.hero.intro}
          </p>
        </div>
      </div>
    </section>
  );
}
