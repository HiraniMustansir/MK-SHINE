"use client";

import { useEffect } from "react";
import { gsap, MOTION_OK } from "@/lib/motion";

/** Smooths the wheel and anchor jumps. Touch scrolling stays native. */
export function SmoothScroll() {
  useEffect(() => {
    if (!matchMedia(MOTION_OK).matches) return;
    let stop = () => {};
    let gone = false;
    // Not needed for the first paint, so it loads afterwards; until then scrolling is native.
    void import("lenis").then(({ default: Lenis }) => {
      if (gone) return;
      const lenis = new Lenis({ anchors: { duration: 1 }, autoToggle: true });
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      stop = () => {
        gsap.ticker.remove(raf);
        lenis.destroy();
      };
    });
    return () => {
      gone = true;
      stop();
    };
  }, []);
  return null;
}
