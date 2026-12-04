"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

/**
 * RubberSegment — an elastic segmented control with rubber-band physics.
 *
 * The thumb is a spring-driven slab: it stretches with velocity, squashes
 * on landing, overshoots its slot (capped by `glide`), and can be dragged
 * with soft resistance past the edges. Labels are aware of the thumb and
 * crossfade to the active color as it passes over them.
 *
 * Works uncontrolled (`defaultValue`) or controlled (`value`) — the latter
 * for scroll-spy driven navigation. Pure rAF physics, no animation library.
 */

type Size = "sm" | "md" | "lg";
type PresetName = "default" | "periods" | "snappy" | "bouncy";
type Semantic = "radio" | "tabs";

interface Preset {
  k: number; // spring stiffness
  c: number; // damping
  stretch: number; // 0..100 — velocity-based elongation
  squash: number; // 0..10 — landing squash
  glide: number; // 0..100 — allowed overshoot, % of slot width
}

const PRESETS: Record<PresetName, Preset> = {
  default: { k: 170, c: 16, stretch: 80, squash: 3, glide: 60 },
  periods: { k: 205, c: 17.5, stretch: 100, squash: 3, glide: 75 },
  snappy: { k: 330, c: 27, stretch: 55, squash: 1.5, glide: 30 },
  bouncy: { k: 150, c: 11, stretch: 120, squash: 5, glide: 100 },
};

const SIZES: Record<Size, { h: number; font: number; padX: number }> = {
  sm: { h: 32, font: 12, padX: 12 },
  md: { h: 40, font: 13, padX: 16 },
  lg: { h: 48, font: 14, padX: 20 },
};

export interface RubberSegmentProps {
  items: string[];
  defaultValue?: string;
  /** Controlled active item (e.g. scroll-spy). Overrides defaultValue. */
  value?: string;
  onChange?: (value: string, index: number) => void;
  trackColor?: string;
  thumbColor?: string;
  textColor?: string;
  activeTextColor?: string;
  /** Border color on the sliding thumb. Defaults to transparent. */
  thumbBorderColor?: string;
  /** Focus ring color. Defaults to thumbColor. */
  focusColor?: string;
  /** Clip the thumb to the track (for navs/pills where it must never spill out). */
  contained?: boolean;
  size?: Size;
  radius?: number;
  inset?: number;
  equalSlots?: boolean;
  stretch?: number;
  squash?: number;
  speed?: number;
  glide?: number;
  draggable?: boolean;
  preset?: PresetName;
  /** Spring stiffness override (preset default 170). Higher = quicker, tighter. */
  stiffness?: number;
  /** Spring damping override (preset default 16). Lower = bouncier overshoot. */
  damping?: number;
  /** "tabs" renders tablist/tab semantics; "radio" (default) radiogroup/radio. */
  semantic?: Semantic;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

export default function RubberSegment({
  items,
  defaultValue,
  value,
  onChange,
  trackColor = "#27272a",
  thumbColor = "#fafafa",
  textColor = "#fafafa",
  activeTextColor = "#18181b",
  thumbBorderColor = "transparent",
  focusColor,
  contained = false,
  size = "md",
  radius = 10,
  inset = 3,
  equalSlots = false,
  stretch,
  squash,
  speed,
  glide,
  draggable = false,
  preset = "default",
  stiffness,
  damping,
  semantic = "radio",
  disabled = false,
  ariaLabel,
  className,
}: RubberSegmentProps) {
  const dim = SIZES[size];
  const p = preset in PRESETS ? PRESETS[preset as PresetName] : PRESETS.default;
  const stretchV = stretch ?? p.stretch;
  const squashV = squash ?? p.squash;
  const glideV = glide ?? p.glide;
  const speedV = Math.max(0.25, speed ?? 1);
  const focusV = focusColor ?? thumbColor;

  const isControlled = value !== undefined;
  const initialIndex = Math.max(
    0,
    items.indexOf((isControlled ? value : defaultValue) ?? ""),
  );

  // --- React state (low frequency) -----------------------------------------
  const [internalIdx, setInternalIdx] = useState(initialIndex);
  const [focusIdx, setFocusIdx] = useState(-1);
  // Selection: derived when controlled, state when uncontrolled.
  const derivedIdx = isControlled
    ? Math.max(0, items.indexOf(value ?? ""))
    : internalIdx;
  const selected = Math.min(derivedIdx, Math.max(0, items.length - 1));

  // --- Refs (high frequency physics) ---------------------------------------
  const trackRef = useRef<HTMLDivElement | null>(null);
  const thumbRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const metricsRef = useRef<{ lefts: number[]; widths: number[] } | null>(null);
  const selectedRef = useRef(initialIndex);
  const xRef = useRef(0); // thumb center, px
  const vRef = useRef(0); // px/s
  const wRef = useRef(0); // displayed thumb width
  const targetRef = useRef(0);
  const sxRef = useRef(1);
  const sRef = useRef(0); // squash offset (<=0)
  const svRef = useRef(0);
  const activeRef = useRef(false);
  const rafRef = useRef(0);
  const lastTRef = useRef(0);
  const reduceRef = useRef(false);
  const draggingRef = useRef(false);
  const dragDesiredRef = useRef(0);
  const dragStartXRef = useRef(0);
  const dragStartCxRef = useRef(0);
  const movedRef = useRef(false);
  const downIdxRef = useRef(-1);
  const pointerUpAtRef = useRef(0);

  const onChangeRef = useRef(onChange);
  const itemsRef = useRef(items);
  const springRef = useRef({ k: p.k, c: p.c });
  const propsRef = useRef({
    inset,
    stretch: stretchV,
    squash: squashV,
    glide: glideV,
    speed: speedV,
    draggable,
    disabled,
    controlled: isControlled,
    textColor,
    activeTextColor,
  });

  // Keep the refs the physics loop reads fresh after every commit.
  useEffect(() => {
    onChangeRef.current = onChange;
    itemsRef.current = items;
    springRef.current = { k: stiffness ?? p.k, c: damping ?? p.c };
    propsRef.current = {
      inset,
      stretch: stretchV,
      squash: squashV,
      glide: glideV,
      speed: speedV,
      draggable,
      disabled,
      controlled: isControlled,
      textColor,
      activeTextColor,
    };
  });

  // --- Helpers ---------------------------------------------------------------
  const centerOf = useCallback((i: number): number => {
    const m = metricsRef.current;
    if (!m) return 0;
    const l = m.lefts[i];
    const w = m.widths[i];
    if (l === undefined || w === undefined) return 0;
    return l + w / 2;
  }, []);

  const nearestIndex = useCallback((x: number): number => {
    const m = metricsRef.current;
    if (!m) return 0;
    let best = Infinity;
    let idx = 0;
    for (let i = 0; i < m.lefts.length; i++) {
      const l = m.lefts[i];
      const w = m.widths[i];
      if (l === undefined || w === undefined) continue;
      const d = Math.abs(l + w / 2 - x);
      if (d < best) {
        best = d;
        idx = i;
      }
    }
    return idx;
  }, []);

  const apply = useCallback(() => {
    const m = metricsRef.current;
    const thumb = thumbRef.current;
    if (!m || !thumb || m.lefts.length === 0) return;
    const pr = propsRef.current;

    // Width is pinned to the SELECTED slot (not the nearest) so the thumb
    // can never swell over a neighbor while in flight.
    const wT = m.widths[selectedRef.current] ?? wRef.current;
    wRef.current += (wT - wRef.current) * 0.35;

    // Clamp total horizontal scale so stretched width stays ≤ ~1.22× slot.
    const maxSx = (wT * 1.22) / Math.max(1, wRef.current);
    const sx = Math.max(0.6, Math.min(sxRef.current, maxSx));

    const half = (wRef.current * sx) / 2;
    const tx = xRef.current - (pr.inset + wRef.current / 2);
    const sy = 1 + sRef.current;

    thumb.style.width = `${wRef.current}px`;
    thumb.style.transform = `translate3d(${tx}px, 0, 0) scaleX(${sx}) scaleY(${sy})`;

    // Thumb-aware label crossfade
    const x = xRef.current;
    for (let i = 0; i < m.lefts.length; i++) {
      const el = labelRefs.current[i];
      const l = m.lefts[i];
      const w = m.widths[i];
      if (!el || l === undefined || w === undefined) continue;
      const overlap = Math.min(x + half, l + w) - Math.max(x - half, l);
      const ratio = Math.max(0, Math.min(1, overlap / Math.max(1, w)));
      el.style.color = ratio > 0.55 ? pr.activeTextColor : pr.textColor;
    }
  }, []);

  const tickFnRef = useRef<(now: number) => void>(() => {});

  const ensureLoop = useCallback(() => {
    if (activeRef.current) return;
    if (reduceRef.current) {
      // Reduced motion: snap without animation.
      xRef.current = targetRef.current;
      vRef.current = 0;
      sRef.current = 0;
      svRef.current = 0;
      sxRef.current = 1;
      apply();
      return;
    }
    activeRef.current = true;
    lastTRef.current = 0;
    rafRef.current = requestAnimationFrame((t) => tickFnRef.current(t));
  }, [apply]);

  // The physics frame — recreated each render but only ever invoked via ref.
  const tickFn = (now: number) => {
    const m = metricsRef.current;
    if (!m || m.lefts.length === 0) {
      activeRef.current = false;
      return;
    }
    const pr = propsRef.current;
    const { k, c } = springRef.current;
    const prevT = lastTRef.current || now;
    lastTRef.current = now;
    const dt = Math.max(0.0005, Math.min(0.034, (now - prevT) / 1000)) * pr.speed;

    const n = m.lefts.length;
    const first = m.lefts[0];
    const firstW = m.widths[0];
    const lastL = m.lefts[n - 1];
    const lastW = m.widths[n - 1];
    if (first === undefined || firstW === undefined || lastL === undefined || lastW === undefined) {
      activeRef.current = false;
      return;
    }
    const c0 = first + firstW / 2;
    const cN = lastL + lastW / 2;
    const avgW = m.widths.reduce((a, b) => a + b, 0) / n;

    if (draggingRef.current) {
      // Direct manipulation: thumb chases the pointer, velocity feeds stretch.
      const prevX = xRef.current;
      xRef.current += (dragDesiredRef.current - xRef.current) * Math.min(1, dt * 22);
      vRef.current = (xRef.current - prevX) / dt;
      targetRef.current = dragDesiredRef.current;
    } else {
      // Spring integration toward target.
      const sgnA = Math.sign(targetRef.current - xRef.current);
      vRef.current += (k * (targetRef.current - xRef.current) - c * vRef.current) * dt;
      xRef.current += vRef.current * dt;
      const sgnB = Math.sign(targetRef.current - xRef.current);
      // Landing impact → squash
      if (sgnA !== 0 && sgnB !== 0 && sgnA !== sgnB && Math.abs(vRef.current) > 180) {
        svRef.current -=
          Math.min(2800, Math.abs(vRef.current)) * 0.0009 * (pr.squash / 3);
      }
      // Glide clamp at the rubber edges (with a soft wall bounce)
      const g = (pr.glide / 100) * (m.widths[selectedRef.current] ?? avgW);
      if (xRef.current < c0 - g) {
        xRef.current = c0 - g;
        if (vRef.current < -250) {
          svRef.current -= Math.abs(vRef.current) * 0.0006 * (pr.squash / 3);
          vRef.current *= -0.3;
        } else if (vRef.current < 0) vRef.current = 0;
      } else if (xRef.current > cN + g) {
        xRef.current = cN + g;
        if (vRef.current > 250) {
          svRef.current -= Math.abs(vRef.current) * 0.0006 * (pr.squash / 3);
          vRef.current *= -0.3;
        } else if (vRef.current > 0) vRef.current = 0;
      }
    }

    // Squash recovery spring (scaleY offset back to 0)
    svRef.current += (-260 * sRef.current - 16 * svRef.current) * dt;
    sRef.current += svRef.current * dt;
    if (sRef.current < -0.28) sRef.current = -0.28;

    // Velocity → stretch
    sxRef.current =
      (pr.stretch / 100) * 0.45 * Math.min(1, Math.abs(vRef.current) / 2400);

    apply();

    // Settled?
    const err = Math.abs(targetRef.current - xRef.current);
    if (
      !draggingRef.current &&
      err < 0.4 &&
      Math.abs(vRef.current) < 6 &&
      Math.abs(sRef.current) < 0.002 &&
      Math.abs(svRef.current) < 0.01
    ) {
      xRef.current = targetRef.current;
      vRef.current = 0;
      sRef.current = 0;
      svRef.current = 0;
      sxRef.current = 1;
      const m2 = metricsRef.current;
      if (m2) wRef.current = m2.widths[selectedRef.current] ?? wRef.current;
      apply();
      activeRef.current = false;
      return;
    }
    rafRef.current = requestAnimationFrame((t) => tickFnRef.current(t));
  };

  // Refresh the loop's frame fn after every commit (no ref writes in render).
  useEffect(() => {
    tickFnRef.current = tickFn;
  });

  // --- Measurement -----------------------------------------------------------
  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const tRect = track.getBoundingClientRect();
    const lefts: number[] = [];
    const widths: number[] = [];
    for (const el of slotRefs.current) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      lefts.push(r.left - tRect.left);
      widths.push(r.width);
    }
    metricsRef.current = { lefts, widths };
  }, []);

  // Initial layout: snap to the default slot.
  useLayoutEffect(() => {
    measure();
    const m = metricsRef.current;
    if (m && m.lefts.length > 0) {
      const c = centerOf(selectedRef.current);
      targetRef.current = c;
      xRef.current = c;
      wRef.current = m.widths[selectedRef.current] ?? 60;
      if (thumbRef.current) thumbRef.current.style.opacity = "1";
      apply();
    }
  }, [measure, centerOf, apply]);

  // Re-measure when content/size changes; retarget the spring.
  useEffect(() => {
    measure();
    if (metricsRef.current && metricsRef.current.lefts.length > 0) {
      const c = centerOf(selectedRef.current);
      targetRef.current = c;
      if (!activeRef.current) {
        xRef.current = c;
        apply();
      } else {
        ensureLoop();
      }
    }
  }, [items, size, equalSlots, measure, centerOf, apply, ensureLoop]);

  // Controlled value changes (scroll-spy): retarget the spring, no setState.
  useEffect(() => {
    if (!propsRef.current.controlled) return;
    const i = Math.max(0, itemsRef.current.indexOf(value ?? ""));
    if (i === selectedRef.current) return;
    selectedRef.current = i;
    const m = metricsRef.current;
    if (m && m.lefts[i] !== undefined) {
      targetRef.current = centerOf(i);
      ensureLoop();
    }
  });

  // Re-measure once web fonts have loaded — slot widths measured with
  // fallback fonts are stale and make the thumb overlap neighbors.
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (cancelled) return;
      measure();
      const m = metricsRef.current;
      if (m && m.lefts.length > 0) {
        targetRef.current = centerOf(selectedRef.current);
        if (!activeRef.current) {
          xRef.current = targetRef.current;
          apply();
        } else {
          ensureLoop();
        }
      }
    });
    return () => {
      cancelled = true;
    };
  }, [measure, centerOf, apply, ensureLoop]);

  // Resize + reduced-motion watchers.
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      measure();
      if (metricsRef.current && metricsRef.current.lefts.length > 0) {
        const c = centerOf(selectedRef.current);
        targetRef.current = c;
        if (!activeRef.current) {
          xRef.current = c;
          apply();
        } else {
          ensureLoop();
        }
      }
    });
    if (trackRef.current) ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [measure, centerOf, apply, ensureLoop]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reduceRef.current = mq.matches;
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  // --- Selection ---------------------------------------------------------------
  const select = useCallback(
    (i: number) => {
      const m = metricsRef.current;
      if (!m || propsRef.current.disabled) return;
      if (i < 0 || i >= m.lefts.length) return;
      const c = centerOf(i);
      targetRef.current = c;
      if (selectedRef.current !== i) {
        selectedRef.current = i;
        if (!propsRef.current.controlled) setInternalIdx(i);
        const val = itemsRef.current[i];
        if (val !== undefined) onChangeRef.current?.(val, i);
      }
      ensureLoop();
    },
    [centerOf, ensureLoop],
  );

  // --- Pointer (drag) ------------------------------------------------------------
  const slotIndexFromEvent = (e: ReactPointerEvent<HTMLDivElement>): number => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-slot]");
    if (!el) return -1;
    const idx = Number(el.dataset.slot);
    return Number.isFinite(idx) ? idx : -1;
  };

  const rubberClamp = useCallback((desired: number): number => {
    const m = metricsRef.current;
    if (!m || m.lefts.length === 0) return desired;
    const n = m.lefts.length;
    const first = m.lefts[0];
    const firstW = m.widths[0];
    const lastL = m.lefts[n - 1];
    const lastW = m.widths[n - 1];
    if (first === undefined || firstW === undefined || lastL === undefined || lastW === undefined)
      return desired;
    const c0 = first + firstW / 2;
    const cN = lastL + lastW / 2;
    const avgW = m.widths.reduce((a, b) => a + b, 0) / n;
    const resist = (over: number) => avgW * 0.55 * Math.tanh(over / (avgW * 1.1));
    if (desired < c0) desired = c0 - resist(c0 - desired);
    if (desired > cN) desired = cN + resist(desired - cN);
    return desired;
  }, []);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled || (e.pointerType === "mouse" && e.button !== 0)) return;
    downIdxRef.current = slotIndexFromEvent(e);
    movedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartCxRef.current = xRef.current;
    dragDesiredRef.current = xRef.current;
    draggingRef.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* no-op */
    }
    ensureLoop();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || disabled) return;
    if (!propsRef.current.draggable) return;
    const dx = e.clientX - dragStartXRef.current;
    if (!movedRef.current && Math.abs(dx) > 5) movedRef.current = true;
    if (!movedRef.current) return;
    dragDesiredRef.current = rubberClamp(dragStartCxRef.current + dx);
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    pointerUpAtRef.current = performance.now();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* no-op */
    }
    if (!propsRef.current.draggable || !movedRef.current) {
      if (downIdxRef.current >= 0) select(downIdxRef.current);
    } else {
      select(nearestIndex(xRef.current));
    }
    downIdxRef.current = -1;
  };

  // --- Keyboard -----------------------------------------------------------------
  const onSlotKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = items.length;
    let next = -1;
    if (e.key === "ArrowRight") next = Math.min(n - 1, i + 1);
    else if (e.key === "ArrowLeft") next = Math.max(0, i - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    if (next >= 0) {
      e.preventDefault();
      select(next);
      slotRefs.current[next]?.focus();
    }
  };

  // --- Render ---------------------------------------------------------------------
  const trackStyle: CSSProperties = {
    background: trackColor,
    borderRadius: radius + inset,
    height: dim.h,
    padding: inset,
    width: equalSlots ? "100%" : "fit-content",
    // Contained mode: the thumb squashes against the edges instead of
    // spilling past them (drag stretch, glide overshoot, in-flight width).
    overflow: contained ? "hidden" : undefined,
    opacity: disabled ? 0.55 : 1,
    pointerEvents: disabled ? "none" : undefined,
  };

  const isTabs = semantic === "tabs";

  return (
    <div
      ref={trackRef}
      role={isTabs ? "tablist" : "radiogroup"}
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={`relative inline-flex touch-pan-y select-none items-stretch ${className ?? ""}`}
      style={trackStyle}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {/* The rubber thumb */}
      <div
        ref={thumbRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          left: inset,
          top: inset,
          bottom: inset,
          width: 0,
          opacity: 0,
          background: thumbColor,
          border: `1px solid ${thumbBorderColor}`,
          borderRadius: radius,
          boxShadow: "0 1px 6px rgba(0,0,0,0.35), 0 6px 16px -8px rgba(0,0,0,0.45)",
          transformOrigin: "50% 50%",
          willChange: "transform, width",
        }}
      />

      {items.map((item, i) => {
        const isSelected = i === selected;
        return (
          <button
            key={item}
            ref={(el) => {
              slotRefs.current[i] = el;
            }}
            type="button"
            role={isTabs ? "tab" : "radio"}
            aria-checked={isTabs ? undefined : isSelected}
            aria-selected={isTabs ? isSelected : undefined}
            data-slot={i}
            tabIndex={isSelected && !disabled ? 0 : -1}
            disabled={disabled}
            onKeyDown={(e) => onSlotKeyDown(e, i)}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) setFocusIdx(i);
            }}
            onBlur={() => setFocusIdx(-1)}
            onClick={() => {
              // Skip if this click was already handled by the pointer path.
              if (performance.now() - pointerUpAtRef.current < 200) return;
              select(i);
            }}
            style={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              flex: equalSlots ? "1 1 0%" : undefined,
              padding: equalSlots ? "0 8px" : `0 ${dim.padX}px`,
              background: "transparent",
              border: "none",
              borderRadius: radius,
              boxShadow: focusIdx === i ? `0 0 0 2px ${focusV}` : undefined,
              cursor: disabled ? "default" : "pointer",
              fontSize: dim.font,
              fontWeight: 500,
              lineHeight: 1,
              whiteSpace: "nowrap",
              WebkitTapHighlightColor: "transparent",
            }}
          >
            <span
              ref={(el) => {
                labelRefs.current[i] = el;
              }}
              style={{
                color: i === selected ? activeTextColor : textColor,
                transition: "color 140ms linear",
                userSelect: "none",
              }}
            >
              {item}
            </span>
          </button>
        );
      })}

      <span
        aria-live="polite"
        style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}
      >
        {isTabs ? `${items[selected]} section` : `${items[selected]} selected`}
      </span>
    </div>
  );
}
