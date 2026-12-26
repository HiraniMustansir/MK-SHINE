import { onScrollFrame } from "@/lib/scenes";

/** Outlined text fills with liquid down to the middle of the window. */
export function startAbout(section: HTMLElement) {
  const texts = [...section.querySelectorAll<HTMLElement>(".fill-text")];
  const read = () => {
    const level = innerHeight * 0.62;
    for (const el of texts) {
      const box = el.getBoundingClientRect();
      if (box.bottom < -200 || box.top > innerHeight + 200) continue;
      el.style.setProperty("--level", `${(level - box.top).toFixed(0)}px`);
    }
  };
  section.dataset.motion = "on";
  read();
  const off = onScrollFrame(read);
  window.addEventListener("resize", read);
  return () => {
    off();
    window.removeEventListener("resize", read);
    delete section.dataset.motion;
  };
}
