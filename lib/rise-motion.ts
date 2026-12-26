import { gsap } from "@/lib/motion";

/**
 * Words marked `data-rise` slide up from behind an edge as they come into view, once.
 * Only what is still below the window is hidden first, so nothing on screen ever blinks.
 */
export function startRise() {
  const waiting = [...document.querySelectorAll<HTMLElement>("[data-rise]")].filter((el) => el.getBoundingClientRect().top > innerHeight);
  const hidden = { clipPath: "inset(0% -5% 100% -5%)", y: 48 };
  gsap.set(waiting, hidden);
  const observer = new IntersectionObserver(
    (entries) => {
      const seen = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      if (!seen.length) return;
      for (const el of seen) observer.unobserve(el);
      gsap.to(seen, {
        clipPath: "inset(-15% -5% -15% -5%)",
        y: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.06,
        clearProps: "clipPath,transform",
      });
    },
    { rootMargin: "0px 0px -6% 0px" },
  );
  for (const el of waiting) observer.observe(el);
  return () => {
    observer.disconnect();
    gsap.killTweensOf(waiting);
    gsap.set(waiting, { clearProps: "clipPath,transform" });
  };
}
