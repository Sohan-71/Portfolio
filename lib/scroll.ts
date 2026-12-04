/**
 * Anchor scrolling shared by the nav and the global `a[href^="#"]` handler.
 *
 * Sections are padded boxes (pt-24 / sm:pt-28), so the box's top edge is
 * NOT where the reader wants to land — its padding is. Lenis resolves a
 * target to `rect.top + animatedScroll - scrollMarginTop + offset`, which
 * leaves the element's top edge at viewport y = -offset. With padding-top P,
 * the first visible content therefore lands at `-offset + P`.
 *
 * Lenis already applies the element's `scroll-margin-top` itself, so the offset
 * only has to account for P: `offset = P - NAV_CLEARANCE`. Subtracting the
 * scroll margin here too would double-count it and strand every section far
 * below the nav. The native fallback does subtract it, because a manual
 * `window.scrollTo` ignores `scroll-margin-top`.
 */

/** Space to leave between the top of the viewport and a section's content. */
const NAV_CLEARANCE = 96;

/**
 * Resolve the scroll offset for a section so its first content sits just
 * below the fixed nav rather than below the section's own padding.
 */
export function anchorOffset(el: HTMLElement): number {
  const paddingTop = Number.parseFloat(getComputedStyle(el).paddingTop);
  const base = Number.isNaN(paddingTop) ? 0 : paddingTop;
  return base - NAV_CLEARANCE;
}

/** The scroll margin is only for the native path; Lenis reads it itself. */
function scrollMarginOf(el: HTMLElement): number {
  const margin = Number.parseFloat(getComputedStyle(el).scrollMarginTop);
  return Number.isNaN(margin) ? 0 : margin;
}

/** Minimal surface of the shared Lenis instance that we depend on. */
interface ScrollEngine {
  scrollTo(
    target: HTMLElement | number,
    options: { offset?: number; immediate?: boolean; duration?: number },
  ): void;
}

/**
 * Scroll a section into view, clearing the fixed nav. Falls back to native
 * smooth scrolling when Lenis is unavailable (reduced motion, or before
 * SmoothScroll has mounted).
 */
export function scrollToSection(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;

  const lenis = window.__lenis as ScrollEngine | undefined;
  if (lenis) {
    lenis.scrollTo(el, { offset: anchorOffset(el) });
    return;
  }
  const y =
    el.getBoundingClientRect().top +
    window.scrollY +
    anchorOffset(el) -
    scrollMarginOf(el);
  window.scrollTo({ top: y, behavior: "smooth" });
}

declare global {
  interface Window {
    /** Shared Lenis instance so non-anchor UI (e.g. rubber nav) can scroll too. */
    __lenis?: ScrollEngine | undefined;
  }
}
