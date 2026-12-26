import { startAbout } from "@/lib/about-motion";
import { startAudience } from "@/lib/audience-motion";
import { gsap, MOTION_OK } from "@/lib/motion";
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

  // The window needs its own code and a second WebGL context: only once it is a few screens away.
  let gone = false;
  const contact = document.getElementById("contact");
  const near = new IntersectionObserver(
    (entries) => {
      if (!contact || !entries.some((e) => e.isIntersecting)) return;
      near.disconnect();
      void import("@/lib/steam").then(({ startSteam }) => {
        if (gone) return;
        const quiet = "(prefers-reduced-motion: reduce)";
        mm.add(MOTION_OK, () => startSteam(contact));
        mm.add(quiet, () => startSteam(contact, true));
      });
    },
    { rootMargin: "250% 0px" },
  );
  if (contact) near.observe(contact);
  return () => {
    gone = true;
    near.disconnect();
    mm.revert();
  };
}
