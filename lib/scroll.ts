import type Lenis from "lenis";

/** Set while smooth wheel scrolling runs, so jumps go through it. */
export const scroller: { lenis: Lenis | null } = { lenis: null };

export function scrollToY(y: number) {
  if (scroller.lenis) scroller.lenis.scrollTo(y, { duration: 0.8 });
  else window.scrollTo({ top: y });
}
