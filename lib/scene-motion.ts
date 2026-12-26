import { startAbout } from "@/lib/about-motion";
import { startAudience } from "@/lib/audience-motion";
import { startDrop } from "@/lib/drop-stage";
import { gsap, MOTION_OK, PINNED } from "@/lib/motion";
import { startRange } from "@/lib/range-motion";

/** Starts the lower scenes. Each runs only while its query matches and cleans up after itself. */
export function startScenes() {
  const mm = gsap.matchMedia();
  const add = (id: string, query: string, start: (el: HTMLElement) => () => void) => {
    const el = document.getElementById(id);
    if (el) mm.add(query, () => start(el));
  };
  add("range", MOTION_OK, startRange);
  add("about", MOTION_OK, startAbout);
  add("audience", MOTION_OK, startAudience);
  add("drop", PINNED, startDrop);
  return () => mm.revert();
}
