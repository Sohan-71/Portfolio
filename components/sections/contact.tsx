import { ArrowUpRight, Mail } from "lucide-react";
import type { ReactNode } from "react";

import Reveal from "@/components/ui/reveal";
import { SectionTitle } from "@/components/ui/section-title";
import { site } from "@/lib/site";

export function ContactSection(): ReactNode {
  return (
    <section
      id="contact"
      className="relative scroll-mt-24 py-32 sm:py-40"
    >
      <div className="mx-auto max-w-300 px-6 sm:px-10">
        <SectionTitle align="center" lines={[{ text: site.contact.heading }]} />
        <p className="mx-auto mt-4 max-w-[46ch] text-center text-[15px] text-subtitle sm:text-[16px]">
          {site.contact.description}
        </p>

        <Reveal
          as="p"
          delay={0.16}
          className="mx-auto mt-12 max-w-[16ch] text-center text-[2rem] leading-[1.08] font-medium tracking-tight text-ivory sm:text-5xl sm:leading-[1.05] lg:text-6xl"
        >
          {site.contact.title}
        </Reveal>

        <Reveal
          delay={0.24}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href={`mailto:${site.contact.email}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-solid focus-ring"
          >
            <Mail size={16} aria-hidden="true" /> Email
          </a>
          <a
            href={site.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost focus-ring"
          >
            LinkedIn <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </Reveal>

        <Reveal delay={0.3}>
          <p className="mt-20 border-t border-border pt-8 text-center font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
            {new Date().getFullYear()} · {site.name} — built with curiosity
          </p>
        </Reveal>
      </div>
    </section>
  );
}
