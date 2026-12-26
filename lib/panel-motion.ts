import { gsap, motion } from "@/lib/motion";

const q = <T extends HTMLElement>(root: HTMLElement, name: string) => root.querySelector<T>(`[data-panel="${name}"]`)!;

/** The pack someone picked: inside the link, or the big one beside "View details". */
export function sourceImage(opener: HTMLElement | null): HTMLElement | null {
  return opener?.querySelector<HTMLElement>(".pack img") ?? opener?.closest("article")?.querySelector<HTMLElement>(".pack img") ?? null;
}

function words(dialog: HTMLElement) {
  const items = q(dialog, "copy").children;
  gsap.fromTo(
    items,
    { x: 56, opacity: 0 },
    { x: 0, opacity: 1, duration: 0.65, ease: "expo.out", stagger: 0.045, delay: 0.16, clearProps: "transform,opacity" },
  );
}

/** The pack flies from where it stood, while its liquid spreads out from the same spot. */
export function openMotion(dialog: HTMLElement, source: HTMLElement | null) {
  const pack = q(dialog, "pack");
  const fill = q(dialog, "fill");
  const image = pack.querySelector("img")!;
  const to = image.getBoundingClientRect();
  const from = source?.getBoundingClientRect();
  const seen = from && from.width > 0 && from.bottom > 0 && from.top < innerHeight;
  const start = seen ? from : { left: to.left, top: innerHeight, width: to.width, height: to.height };
  const x = start.left + start.width / 2;
  const y = start.top + start.height / 2;

  gsap.fromTo(
    fill,
    { x: x - innerWidth / 2, y: y - innerHeight / 2, scale: 0.02, opacity: 1 },
    { scale: 1, x: 0, y: 0, duration: 0.8, ease: "power2.out" },
  );
  gsap.fromTo(
    pack,
    {
      x: x - (to.left + to.width / 2),
      y: start.top + start.height - to.bottom,
      scale: start.height / to.height,
      rotation: seen ? -6 : 0,
      transformOrigin: "50% 100%",
    },
    { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.7, ease: "expo.out", clearProps: "transform" },
  );
  gsap.fromTo(
    ["bar", "nav", "around", "note"].map((name) => q(dialog, name)),
    { opacity: 0 },
    { opacity: 1, duration: 0.35, delay: 0.3, clearProps: "opacity" },
  );
  words(dialog);
  if (source && seen) {
    source.style.opacity = "0";
    gsap.delayedCall(0.5, () => (source.style.opacity = ""));
  }
}

export function closeMotion(dialog: HTMLElement, done: () => void) {
  dialog.style.background = "";
  gsap.to(["copy", "bar", "nav", "around", "note"].map((name) => q(dialog, name)), { opacity: 0, duration: 0.12 });
  gsap.to(q(dialog, "pack"), { y: 90, opacity: 0, duration: 0.2, ease: "power2.in" });
  gsap.to(q(dialog, "fill"), { opacity: 0, duration: 0.22, ease: "power1.in", onComplete: done });
}

/** Puts everything back, so the next opening starts clean. */
export function resetMotion(dialog: HTMLElement) {
  const parts = dialog.querySelectorAll("[data-panel], [data-panel] *");
  gsap.killTweensOf(parts);
  dialog.style.background = "";
  gsap.set(dialog.querySelectorAll("[data-panel], [data-panel='copy'] > *"), { clearProps: "transform,opacity" });
}

/** Previous and next: the pack turns in from the side it comes from. */
export function swapMotion(dialog: HTMLElement, direction: number, before: string) {
  // The new liquid spreads over the old one, soft at its edge.
  dialog.style.background = `radial-gradient(circle, ${before}, color-mix(in oklab, ${before} 66%, #000) 50%, color-mix(in oklab, ${before} 30%, #000))`;
  gsap.fromTo(
    q(dialog, "fill"),
    { x: direction * innerWidth * 0.5, scale: 0.02, opacity: 1 },
    { x: 0, scale: 1, duration: 0.9, ease: "power2.out" },
  );
  gsap.fromTo(
    q(dialog, "pack"),
    { x: direction * innerWidth * 0.3, rotationY: direction * -70, opacity: 0, transformPerspective: 1400 },
    { x: 0, rotationY: 0, opacity: 1, duration: 0.8, ease: "expo.out", clearProps: "transform,opacity" },
  );
  words(dialog);
}

/** Another size: the pack drops in and settles. */
export function sizeMotion(dialog: HTMLElement) {
  const pack = q(dialog, "pack");
  gsap.fromTo(pack, { y: -90 }, { y: 0, duration: 0.55, ease: "bounce.out" });
  gsap.fromTo(
    pack,
    { rotation: 3, transformOrigin: "50% 100%" },
    { rotation: 0, ...motion.settle, delay: 0.2, clearProps: "transform" },
  );
}
