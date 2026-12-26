"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

export { gsap, useGSAP };

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** When the six products share one pinned screen. Same condition as in globals.css. */
export const PINNED = "(prefers-reduced-motion: no-preference) and (min-height: 37rem)";

/** Durations and eases from the PRD's motion table. */
export const motion = {
  step: { duration: 0.8, ease: "power3.inOut" },
  /** The PRD says 0.9 s; slowed on request, so the colours visibly blend. */
  liquid: { duration: 1.3, ease: "power2.inOut" },
  settle: { duration: 1.1, ease: "elastic.out(1, 0.6)" },
} as const;
