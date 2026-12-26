import { gsap } from "@/lib/motion";

/** Packs lean towards the cursor; on touch they lean as the shelf is swiped. */
export function startRange(section: HTMLElement) {
  const shelf = section.querySelector<HTMLElement>("ul")!;
  const lean = (link: HTMLElement, x: number, y: number) => {
    link.style.setProperty("--turn", (x * 16).toFixed(1));
    link.style.setProperty("--tip", (y * -6).toFixed(1));
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const link = (e.target as Element).closest<HTMLElement>("[data-product]");
    if (!link) return;
    const box = link.getBoundingClientRect();
    lean(link, ((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1);
  };
  const onOut = (e: PointerEvent) => {
    const link = (e.target as Element).closest<HTMLElement>("[data-product]");
    if (link && !link.contains(e.relatedTarget as Node | null)) lean(link, 0, 0);
  };
  let frame = 0;
  const onSwipe = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      for (const link of shelf.querySelectorAll<HTMLElement>("[data-product]")) {
        const box = link.getBoundingClientRect();
        lean(link, gsap.utils.clamp(-1, 1, ((box.left + box.width / 2) / innerWidth - 0.5) * -1.6), 0);
      }
    });
  };
  section.addEventListener("pointermove", onMove);
  section.addEventListener("pointerout", onOut);
  shelf.addEventListener("scroll", onSwipe, { passive: true });

  // A new filter sets its packs down on the shelf.
  const onFilter = () => {
    gsap.fromTo(
      shelf.querySelectorAll(".shelf-pack"),
      { y: -46, rotation: () => gsap.utils.random(-5, 5) },
      { y: 0, rotation: 0, duration: 0.7, ease: "bounce.out", stagger: 0.06, overwrite: true, clearProps: "transform" },
    );
  };
  section.addEventListener("filter", onFilter);
  return () => {
    cancelAnimationFrame(frame);
    section.removeEventListener("pointermove", onMove);
    section.removeEventListener("pointerout", onOut);
    shelf.removeEventListener("scroll", onSwipe);
    section.removeEventListener("filter", onFilter);
    gsap.killTweensOf(shelf.querySelectorAll(".shelf-pack"));
  };
}
