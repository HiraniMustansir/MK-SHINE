import { gsap } from "@/lib/motion";
import { onScrollFrame } from "@/lib/scenes";

/** Things afloat rise past the words as the page scrolls, the near ones faster; the pack turns a little. */
export function startAbout(section: HTMLElement) {
  const layers = [...section.querySelectorAll<HTMLElement>("[data-near]")].map((el) => ({
    el,
    near: Number(el.dataset.near),
    turn: Number(el.dataset.turn ?? 0),
  }));
  const read = () => {
    const box = section.getBoundingClientRect();
    if (box.bottom < -100 || box.top > innerHeight + 100) return;
    const p = gsap.utils.clamp(0, 1, (innerHeight - box.top) / (box.height + innerHeight)) - 0.5;
    for (const { el, near, turn } of layers)
      el.style.transform = `translate3d(0, ${(p * near * -innerHeight).toFixed(1)}px, 0) rotate(${(p * turn).toFixed(2)}deg)`;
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
