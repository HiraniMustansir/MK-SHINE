import { gsap } from "@/lib/motion";

/** Which pack lands first, how far aside it starts and how much it tumbles on the way. */
const throws = [
  { x: 0, spin: -50 },
  { x: -60, spin: -110 },
  { x: 60, spin: 100 },
  { x: -90, spin: 120 },
  { x: 90, spin: -130 },
  { x: 0, spin: 70 },
];

/** The six packs float down and settle side by side as the contact scene arrives. */
export function startDrop(section: HTMLElement) {
  const line = section.querySelector<HTMLElement>(".line-up")!;
  const packs = [...section.querySelectorAll<HTMLElement>("[data-drop-pack]")];
  let top = 0;
  let height = 1;
  const measure = () => {
    top = section.getBoundingClientRect().top + scrollY;
    height = line.offsetTop + line.offsetHeight;
  };
  measure();
  // From the scene coming into view until its packs stand fully on screen.
  const goal = () => gsap.utils.clamp(0, 1, (scrollY - top + innerHeight * 0.55) / Math.max(1, height - innerHeight * 0.5));
  let p = -1;
  const tick = (_: number, delta: number) => {
    const g = goal();
    if (g === p) return;
    p = p < 0 ? g : p + (g - p) * (1 - Math.exp(-Math.min(delta, 100) / 180));
    if (Math.abs(g - p) < 0.0005) p = g;
    packs.forEach((el, i) => {
      const t = gsap.utils.clamp(0, 1, (p - i * 0.08) / 0.55);
      const left = (1 - t) ** 2.4;
      const { x, spin } = throws[i]!;
      el.style.transform = `translate3d(${(left * x).toFixed(1)}%, ${(left * innerHeight * -0.75).toFixed(1)}px, 0) rotate(${(left * spin).toFixed(2)}deg)`;
      el.style.opacity = Math.min(1, t * 4).toFixed(3);
    });
  };
  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
    observer.disconnect();
    for (const el of packs) el.removeAttribute("style");
  };
}
