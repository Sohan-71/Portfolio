"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";

import { useOutsideClick } from "@/hooks/use-outside-click";
import { FocusCards } from "@/components/ui/focus-cards";
import Reveal from "@/components/ui/reveal";
import { SectionTitle } from "@/components/ui/section-title";
import { site } from "@/lib/site";

type Project = (typeof site.projects.items)[number];

/** Shared layout ids so a card morphs into the modal (and back) on click. */
const layoutIds = (id: string) => ({
  card: `project-card-${id}`,
  title: `project-title-${id}`,
});

/** Artwork for each card face — one image, toned down into the surface. */
function ProjectVisual({ image }: { image: string | null }) {
  if (image) {
    return (
      <div className="absolute inset-0 bg-[#111618]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-45"
          style={{ backgroundImage: `url('${image}')` }}
        />
      </div>
    );
  }

  // Projects without artwork fall back to a quiet carbon field.
  return <div className="absolute inset-0 bg-[#111618]" />;
}

function ProjectModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const ids = layoutIds(project.id);
  const titleId = `project-modal-title-${project.id}`;

  useOutsideClick(panelRef, onClose);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  // Lock scrolling behind the modal, Lenis included.
  useEffect(() => {
    const { body, documentElement } = document;
    const previousBody = body.style.overflow;
    const previousRoot = documentElement.style.overflow;
    body.style.overflow = "hidden";
    documentElement.style.overflow = "hidden";
    const lenis = window.__lenis as unknown as
      { stop?: () => void; start?: () => void } | undefined;
    lenis?.stop?.();

    return () => {
      body.style.overflow = previousBody;
      documentElement.style.overflow = previousRoot;
      lenis?.start?.();
    };
  }, []);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto overscroll-contain bg-background/70 px-4 py-8 backdrop-blur-md sm:items-center sm:py-12"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <motion.div
        ref={panelRef}
        layoutId={ids.card}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative my-auto w-full max-w-3xl overflow-hidden rounded-4xl border border-slate/70 bg-surface/85 text-foreground shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl"
      >
        {/* The project's own artwork, dimmed so it reads as atmosphere. */}
        {project.image ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-40"
            style={{ backgroundImage: `url('${project.image}')` }}
          />
        ) : null}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, rgba(17,22,24,0.55) 0%, rgba(17,22,24,0.88) 42%, rgba(17,22,24,0.97) 100%)",
          }}
        />
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="focus-ring absolute top-5 right-5 z-10 rounded-full border border-border bg-background/60 p-2 text-foreground/70 transition-colors hover:border-[#38BDF8]/60 hover:text-[#38BDF8] focus-visible:outline-[#38BDF8]"
        >
          <X size={16} />
        </button>

        <div className="relative p-7 sm:p-9">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[12px] tracking-[0.2em] text-[#38BDF8]">
              {project.index}
            </span>
            {project.status ? (
              <span className="rounded-full border border-[#38BDF8]/50 bg-[#38BDF8]/10 px-3 py-0.5 font-mono text-[10px] tracking-[0.16em] text-[#38BDF8] uppercase">
                {project.status}
              </span>
            ) : null}
          </div>

          <motion.h2
            id={titleId}
            layoutId={ids.title}
            className="mt-3 max-w-[24ch] text-[1.9rem] leading-[1.1] font-medium tracking-[-0.025em] sm:text-[2.6rem]"
          >
            {project.name}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.12 }}
            className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground sm:text-base"
          >
            {project.tagline}
          </motion.p>

          <div className="mt-5 flex flex-wrap gap-2">
            {project.technologies.map((t) => (
              <span
                key={t}
                className="rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-1 font-mono text-[11px] text-[#38BDF8]"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="mt-7 grid gap-7 border-t border-border pt-7 md:grid-cols-3">
            <div>
              <p className="eyebrow eyebrow-blue">Problem</p>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-muted-foreground">
                {project.problem}
              </p>
            </div>
            <div>
              <p className="eyebrow eyebrow-blue">What I built</p>
              <p className="mt-3 text-[14.5px] leading-[1.7] text-muted-foreground">
                {project.solution}
              </p>
            </div>
            <div>
              <p className="eyebrow eyebrow-blue">{project.featuresLabel}</p>
              <ul className="mt-3 space-y-2.5">
                {project.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex gap-2.5 text-[14.5px] leading-[1.7] text-muted-foreground"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[0.65em] h-1 w-1 shrink-0 rounded-full bg-[#38BDF8]"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {project.github || project.live ? (
            <div className="mt-8 flex items-center gap-5 border-t border-border pt-6">
              {project.github ? (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring u-link u-link-blue inline-flex items-center gap-1.5 text-[14px] font-medium text-foreground"
                >
                  GitHub
                </a>
              ) : null}
              {project.live ? (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring u-link u-link-blue inline-flex items-center gap-1.5 text-[14px] font-medium text-foreground"
                >
                  Live demo <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function ProjectsSection(): ReactNode {
  const [active, setActive] = useState<Project | null>(null);
  const close = useCallback(() => setActive(null), []);

  return (
    <section
      id="projects"
      className="relative flex min-h-svh scroll-mt-24 flex-col justify-center pt-28 pb-20 sm:pt-32 sm:pb-24"
    >
      <div className="mx-auto w-full max-w-300 px-6 sm:px-10">
        <SectionTitle
          align="center"
          lines={[{ text: site.projects.heading }]}
        />
        <p className="mx-auto mt-4 max-w-[46ch] text-center text-[15px] text-subtitle sm:text-[16px]">
          {site.projects.subheading}
        </p>

        <Reveal className="mt-10">
          <FocusCards
            items={site.projects.items.map((project) => ({
              id: project.id,
              index: project.index,
              title: project.name,
              summary: project.tagline,
              visual: <ProjectVisual image={project.image} />,
              layoutId: layoutIds(project.id).card,
              titleLayoutId: layoutIds(project.id).title,
              onSelect: () => setActive(project),
            }))}
          />
        </Reveal>
      </div>

      <AnimatePresence>
        {active ? (
          <ProjectModal key={active.id} project={active} onClose={close} />
        ) : null}
      </AnimatePresence>
    </section>
  );
}
