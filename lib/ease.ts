/**
 * The one curve the whole site moves on — easeOutQuint.
 * CSS uses `var(--ease)`, GSAP uses GSAP_EASE, motion uses EASE.
 * Same perceived acceleration everywhere: fast launch, long soft settle.
 */

/** motion / framer-motion cubic-bezier tuple. */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** GSAP equivalent of EASE (power4.out ≈ easeOutQuint). */
export const GSAP_EASE = "power4.out";
