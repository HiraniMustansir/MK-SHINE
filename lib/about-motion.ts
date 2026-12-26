import { gsap } from "@/lib/motion";
import { onScrollFrame } from "@/lib/scenes";

/** A slow walk into the hall as the page scrolls: what is near grows faster than what is far. */
export function startAbout(section: HTMLElement) {
  const layers = [...section.querySelectorAll<HTMLElement>("[data-near]")].map((el) => ({ el, near: Number(el.dataset.near) }));
  const read = () => {
    const box = section.getBoundingClientRect();
    if (box.bottom < -100 || box.top > innerHeight + 100) return;
    const p = gsap.utils.clamp(0, 1, (innerHeight - box.top) / (box.height + innerHeight));
    for (const { el, near } of layers) el.style.transform = `scale(${(1 + p * near).toFixed(4)})`;
  };
  read();
  const off = onScrollFrame(read);
  window.addEventListener("resize", read);
  return () => {
    off();
    window.removeEventListener("resize", read);
    for (const { el } of layers) el.style.transform = "";
  };
}
