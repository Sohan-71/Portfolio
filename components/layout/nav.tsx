"use client";

import { useRouter, usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Menu, X } from "lucide-react";
import { motion } from "motion/react";

import { scrollToSection } from "@/lib/scroll";
import { cn } from "@/lib/utils";

const LINKS = [
  { id: "home", label: "About Me" },
  { id: "skills", label: "Skills" },
  { id: "profiles", label: "Profiles" },
  { id: "projects", label: "Projects" },
  { id: "certifications", label: "Certifications" },
  { id: "contact", label: "Contact" },
];

export function Nav(): ReactNode {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  // While a nav click is animating the page, the spy is muted so the thumb
  // lands on the clicked section instead of chasing intermediate ones.
  const spyLockUntil = useRef(0);
  const router = useRouter();
  const pathname = usePathname();

  // Scroll spy. A position probe beats an IntersectionObserver here: a thin
  // observer band can be jumped over entirely by a fast scroll, which made
  // the tab skip whole sections. Sampling each frame always resolves the
  // section actually under the header line.
  useEffect(() => {
    // Sort by real document position rather than nav order: the two can
    // disagree (a stale render after sections were reordered), and the
    // "last section above the line" walk must follow the page itself.
    const sections = LINKS.map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => el !== null)
      .sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );
    let frame = 0;

    const update = () => {
      frame = 0;
      if (performance.now() < spyLockUntil.current) return;

      // The header line sits just under the fixed nav.
      const line = window.innerHeight * 0.32;
      let current = sections[0]?.id;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section.id;
      }
      if (
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2
      ) {
        current = sections[sections.length - 1]?.id ?? current;
      }
      if (current) setActive(current);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const handleSelect = useCallback(
    (id: string) => {
      setActive(id);
      spyLockUntil.current = performance.now() + 1200;
      // Off the home page (e.g. on /kage) the sections don't exist here — go
      // back to the home route and let it scroll to the section.
      if (pathname !== "/") {
        router.push(`/#${id}`);
        return;
      }
      scrollToSection(id);
    },
    [pathname, router],
  );

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-4"
    >
      <div className="nav-shell flex items-center gap-1 rounded-full py-1.5 pr-1.5 pl-4">
        <div className="hidden items-center gap-0.5 md:flex" role="tablist" aria-label="Section navigation">
          {LINKS.map((link) => {
            const isActive = active === link.id;
            return (
              <button
                key={link.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelect(link.id)}
                className={cn(
                  "focus-ring relative rounded-full px-3.5 py-1.5 text-[13.5px] font-medium tracking-tight transition-colors duration-300",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {/* One shared layoutId: the pill glides between tabs and
                    recolours to sage mint as it lands. */}
                {isActive ? (
                  <motion.span
                    layoutId="nav-active-pill"
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-lavender/55 bg-lavender/15"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : null}
                <span className="relative z-10">{link.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="focus-ring inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={16} /> : <Menu size={16} />}
        </button>

        {open ? (
          <div
            id="mobile-menu"
            className="nav-shell absolute top-12 right-0 left-0 rounded-3xl p-3 md:hidden"
          >
            <ul className="flex flex-col">
              {LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={() => setOpen(false)}
                    className={`focus-ring block rounded-2xl px-4 py-2.5 text-[15px] tracking-tight transition-colors ${
                      active === link.id
                        ? "nav-pill"
                        : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </nav>
  );
}
