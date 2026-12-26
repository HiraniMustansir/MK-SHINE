"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK } from "@/lib/motion";

/**
 * The one liquid behind every scene. Until it runs, and wherever it cannot (no WebGL,
 * a slow device, reduced motion), the scenes show the same blends as CSS gradients.
 */
export function LiquidCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !matchMedia(MOTION_OK).matches) return;
    const root = document.documentElement;
    let gone = false;
    let stop = () => {};

    const start = async () => {
      const { createLiquid } = await import("@/lib/liquid-renderer");
      if (gone) return;
      let view: ReturnType<typeof createLiquid>;
      try {
        view = createLiquid(canvas);
      } catch {
        return;
      }

      // Judge speed on settled frames: first lower the resolution, then give up.
      let frames = 0;
      let spent = 0;
      let lowered = false;
      const tick = (time: number, delta: number) => {
        if (document.hidden || document.querySelector("dialog[open]") || root.classList.contains("covered")) return;
        view.frame(time);
        root.classList.add("liquid");
        if (++frames <= 30 || delta > 250) return;
        spent += delta;
        if (frames < 90) return;
        const average = spent / (frames - 30);
        frames = spent = 0;
        if (average < 32) return;
        if (lowered) return stop();
        lowered = true;
        view.setRatio(0.5);
      };
      const lost = (e: Event) => {
        e.preventDefault();
        stop();
      };
      stop = () => {
        gsap.ticker.remove(tick);
        canvas.removeEventListener("webglcontextlost", lost);
        root.classList.remove("liquid");
        view.stop();
        stop = () => {};
      };
      canvas.addEventListener("webglcontextlost", lost);
      gsap.ticker.add(tick);
    };

    // Three.js waits until the page has painted and settled.
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 200));
    const queue = () => idle(() => void start());
    if (document.readyState === "complete") queue();
    else window.addEventListener("load", queue, { once: true });

    return () => {
      gone = true;
      window.removeEventListener("load", queue);
      stop();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="liquid-canvas" />;
}
