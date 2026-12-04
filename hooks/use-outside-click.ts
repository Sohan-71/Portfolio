"use client";

import { useEffect, type RefObject } from "react";

/**
 * Run `handler` when a pointer goes down outside `ref`.
 *
 * Uses `pointerdown` rather than `click` so the dismissal fires the moment the
 * user commits, and so a drag that starts outside and ends inside still counts
 * as an outside click.
 */
export function useOutsideClick<T extends HTMLElement>(
  ref: RefObject<T | null>,
  handler: () => void,
): void {
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      if (event.target instanceof Node && el.contains(event.target)) return;
      handler();
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [ref, handler]);
}
