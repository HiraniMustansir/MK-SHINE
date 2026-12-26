import type { Liquid } from "@/content/products";
import { floats } from "@/lib/floats";
import { gsap } from "@/lib/motion";
import { pose } from "@/lib/pose";

type Body = {
  el: HTMLImageElement;
  near: boolean;
  /** Centre at rest, in hero pixels. */
  homeX: number;
  homeY: number;
  baseX: number;
  baseY: number;
  pushX: number;
  pushY: number;
  angle: number;
  scale: number;
  fade: number;
  opacity: number;
};

const REACH = 400;
const PUSH = 80;
const SECONDS = [5, 7, 6, 8, 5.5, 6.5, 9, 11, 10];

/** The pack leans towards the pointer; what floats around it drifts and keeps out of its way. */
export function startHero(root: HTMLElement, first: Liquid) {
  const arc = root.querySelector<HTMLElement>(".arc")!;
  const layers = [...root.querySelectorAll<HTMLElement>("[data-depth]")].map((el) => ({ el, depth: Number(el.dataset.depth) }));
  const bodies: Body[] = [...root.querySelectorAll<HTMLImageElement>("[data-float]")].map((el, i) => ({
    el,
    near: el.dataset.float === "near",
    homeX: 0,
    homeY: 0,
    baseX: 0,
    baseY: 0,
    pushX: 0,
    pushY: 0,
    angle: (i * 67) % 50 - 25,
    scale: 1,
    fade: 1,
    opacity: Number(getComputedStyle(el).opacity),
  }));

  const measure = () => {
    for (const b of bodies) {
      b.homeX = b.el.offsetLeft + b.el.offsetWidth / 2;
      b.homeY = b.el.offsetTop + b.el.offsetHeight / 2;
    }
  };
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(root);

  const pointer = { x: 0, y: 0, px: -9999, py: -9999 };
  const eased = { x: 0, y: 0 };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    pointer.x = e.clientX / innerWidth - 0.5;
    pointer.y = e.clientY / innerHeight - 0.5;
    pointer.px = e.clientX;
    pointer.py = e.clientY;
  };
  window.addEventListener("pointermove", onMove);

  const tick = (time: number, delta: number) => {
    if (scrollY > root.offsetHeight || document.hidden) return;
    const f = Math.min(delta, 50) / 16.7;
    const ease = 1 - 0.95 ** f;
    eased.x += (pointer.x - eased.x) * ease;
    eased.y += (pointer.y - eased.y) * ease;
    pose.turn = eased.x * 34 + Math.sin(time * 0.7) * 3;
    pose.tip = eased.y * -16;
    pose.bob = Math.sin((time * Math.PI) / 3) * 10;
    arc.style.setProperty("--turn", pose.turn.toFixed(2));
    arc.style.setProperty("--tip", pose.tip.toFixed(2));
    arc.style.setProperty("--bob", `${pose.bob.toFixed(1)}px`);

    for (const { el, depth } of layers) {
      // Near things also leave faster when the page scrolls.
      const y = eased.y * depth - Math.max(0, depth) * scrollY * 0.004;
      el.style.transform = `translate3d(${(eased.x * depth).toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
    bodies.forEach((b, i) => {
      const dx = pointer.px - (b.homeX + b.baseX + b.pushX);
      const dy = pointer.py + scrollY - (b.homeY + b.baseY + b.pushY);
      const distance = Math.hypot(dx, dy) || 1;
      const force = b.near && distance < REACH ? (REACH - distance) / REACH : 0;
      const give = 1 - 0.9 ** f;
      b.pushX += ((dx / distance) * force * -PUSH - b.pushX) * give;
      b.pushY += ((dy / distance) * force * -PUSH - b.pushY) * give;
      b.angle += (b.near ? 0.05 : 0.02) * (i % 2 ? -1 : 1) * (1 + force * 7) * f;
      const phase = ((time + i * 0.7) * Math.PI * 2) / SECONDS[i % SECONDS.length]!;
      const y = b.baseY + b.pushY + Math.sin(phase) * 15;
      const turn = b.angle + Math.cos(phase) * 6;
      b.el.style.transform = `translate3d(${(b.baseX + b.pushX).toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${turn.toFixed(1)}deg) scale(${b.scale.toFixed(3)})`;
      b.el.style.opacity = (b.opacity * b.fade).toFixed(3);
    });
  };
  gsap.ticker.add(tick);

  // The other products' pictures, once nothing more important is loading.
  const preload = window.setTimeout(() => {
    for (const src of new Set(Object.values(floats).flatMap((s) => [...s.near, ...s.far]))) new Image().src = src;
  }, 2500);

  let kind = first;
  return {
    /** Everything is drawn in behind the pack, and comes out again as something else. */
    change(to: Liquid) {
      if (to === kind) return;
      kind = to;
      const middleY = root.offsetHeight / 2;
      bodies.forEach((b, i) => {
        const set = b.near ? floats[to].near : floats[to].far;
        gsap.killTweensOf(b);
        gsap
          .timeline()
          .to(b, {
            baseX: innerWidth / 2 - b.homeX,
            baseY: middleY - b.homeY,
            angle: b.angle + 45,
            scale: 0.1,
            fade: 0,
            duration: 0.5,
            ease: "power2.in",
          })
          .call(() => {
            b.el.src = set[i % set.length]!;
          })
          .to(b, {
            baseX: gsap.utils.random(-45, 45),
            baseY: gsap.utils.random(-45, 45),
            angle: `+=45`,
            scale: 1,
            duration: 1,
            delay: 0.15,
            ease: "back.out(1.5)",
          })
          .to(b, { fade: 1, duration: 0.35 }, "<");
      });
    },
    stop() {
      window.clearTimeout(preload);
      gsap.ticker.remove(tick);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      for (const b of bodies) {
        gsap.killTweensOf(b);
        b.el.removeAttribute("style");
      }
      for (const { el } of layers) el.style.transform = "";
      pose.turn = pose.tip = pose.bob = 0;
    },
  };
}
