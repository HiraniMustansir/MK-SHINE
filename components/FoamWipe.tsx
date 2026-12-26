"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/motion";

const KEY = "mk-shine-wiped";
const COLS = 24;
const ROWS = 14;

type Drip = { x: number; y: number; end: number; r: number; speed: number };

const wanted = () => {
  try {
    return (
      matchMedia(MOTION_OK).matches &&
      !sessionStorage.getItem(KEY) &&
      window.scrollY < 40 &&
      !window.location.search.includes("product=")
    );
  } catch {
    return false; // Storage is blocked: skip the film rather than replay it every time.
  }
};
const never = () => () => {};

/** A film of soap foam over the packs. Wipe it off, or it slides away by itself. */
export function FoamWipe({ onGone }: { onGone: () => void }) {
  const show = useSyncExternalStore(never, wanted, () => null);
  const [done, setDone] = useState(false);
  if (show === null || done) return null;
  return (
    <Film
      skip={!show}
      onGone={() => {
        setDone(true);
        onGone();
      }}
    />
  );
}

function Film({ skip, onGone }: { skip: boolean; onGone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const canvas = ref.current;
      const pen = canvas?.getContext("2d");
      if (skip || !canvas || !pen || !contextSafe) {
        onGone();
        return;
      }

      const ratio = Math.min(window.devicePixelRatio, 1.5);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      pen.scale(ratio, ratio);
      drawFoam(pen, w, h);

      const cleared = new Set<number>();
      const drips: Drip[] = [];
      const brush = gsap.utils.clamp(84, 150, w * 0.12);
      let from: { x: number; y: number } | null = null;
      let leaving = false;

      const leave = contextSafe(() => {
        if (leaving) return;
        leaving = true;
        try {
          sessionStorage.setItem(KEY, "1");
        } catch {}
        canvas.style.pointerEvents = "none";
        gsap.killTweensOf(canvas);
        gsap.to(canvas, { yPercent: 108, rotation: 1.5, duration: 0.95, ease: "power2.in", onComplete: onGone });
      });
      const timer = gsap.delayedCall(2.5, leave);

      const wipe = (e: PointerEvent) => {
        if (leaving) return;
        const box = canvas.getBoundingClientRect();
        const to = { x: e.clientX - box.left, y: e.clientY - box.top };
        const start = from ?? to;
        from = to;
        timer.restart(true);

        // A squeegee: a flat blade held square to the direction it is pulled.
        const length = Math.hypot(to.x - start.x, to.y - start.y);
        const angle = length > 1 ? Math.atan2(to.y - start.y, to.x - start.x) : 0;
        pen.save();
        pen.globalCompositeOperation = "destination-out";
        pen.fillStyle = "#000"; // Fully opaque, or the blade only thins the foam.
        pen.translate(start.x, start.y);
        pen.rotate(angle);
        pen.beginPath();
        pen.roundRect(-13, -brush / 2, length + 26, brush, 9);
        pen.fill();
        pen.restore();

        if (length > 14 && drips.length < 10 && Math.random() < 0.3) {
          const y = to.y + Math.abs(Math.cos(angle)) * brush * 0.5;
          drips.push({ x: to.x, y, end: y + 30 + Math.random() * 80, r: 3 + Math.random() * 3, speed: 0.5 + Math.random() });
        }

        for (let c = 0; c < COLS; c++) {
          for (let r = 0; r < ROWS; r++) {
            if (Math.hypot(((c + 0.5) * w) / COLS - to.x, ((r + 0.5) * h) / ROWS - to.y) < brush * 0.55) {
              cleared.add(r * COLS + c);
            }
          }
        }
        if (cleared.size > COLS * ROWS * 0.45) leave();
      };
      const lift = () => (from = null);

      const run = () => {
        for (let i = drips.length - 1; i >= 0; i--) {
          const d = drips[i]!;
          d.y += d.speed;
          pen.fillStyle = "rgb(238 247 251 / 0.8)";
          pen.beginPath();
          pen.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          pen.fill();
          if (d.y > d.end) drips.splice(i, 1);
        }
      };

      gsap.from(canvas, { opacity: 0, duration: 0.25, ease: "power2.out" });
      canvas.addEventListener("pointermove", wipe);
      canvas.addEventListener("pointerdown", wipe);
      canvas.addEventListener("pointerleave", lift);
      window.addEventListener("scroll", leave, { passive: true, once: true });
      // Phones fire resize when the browser bar moves; only a new width spoils the film.
      const resized = () => {
        if (canvas.clientWidth !== w) leave();
      };
      window.addEventListener("resize", resized);
      gsap.ticker.add(run);
      return () => {
        gsap.ticker.remove(run);
        window.removeEventListener("scroll", leave);
        window.removeEventListener("resize", resized);
      };
    },
    { scope: ref },
  );

  return <canvas ref={ref} aria-hidden="true" className="foam-film" />;
}

/** Packed bubbles over a milky film, with a loose, bubbly top edge. */
function drawFoam(pen: CanvasRenderingContext2D, w: number, h: number) {
  const top = 34;
  pen.fillStyle = "rgb(238 247 251 / 0.86)";
  pen.fillRect(0, top, w, h);
  for (let x = -10; x < w + 20; x += 16 + Math.random() * 22) {
    pen.beginPath();
    pen.arc(x, top + 4, 12 + Math.random() * 20, 0, Math.PI * 2);
    pen.fill();
  }
  const count = Math.min(1100, Math.round((w * h) / 620));
  for (let i = 0; i < count; i++) {
    const r = 3 + Math.random() ** 3 * 30;
    const x = Math.random() * w;
    const y = top + Math.random() * (h - top);
    const shade = pen.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    shade.addColorStop(0, "rgb(255 255 255 / 0.95)");
    shade.addColorStop(0.45, "rgb(255 255 255 / 0.25)");
    shade.addColorStop(0.88, "rgb(160 200 225 / 0.18)");
    shade.addColorStop(1, "rgb(90 140 180 / 0.34)");
    pen.fillStyle = shade;
    pen.beginPath();
    pen.arc(x, y, r, 0, Math.PI * 2);
    pen.fill();
  }
}
