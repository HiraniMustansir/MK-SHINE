import { products } from "@/content/products";
import { liquid } from "@/lib/liquid";
import { gsap } from "@/lib/motion";
import { HERO_TILT, pose } from "@/lib/pose";
import { notifyMove } from "@/lib/scenes";
import { scrollToY } from "@/lib/scroll";

const COUNT = products.length;
/** Where in a change the pack is edge-on and blurred, so packs can swap unseen. */
const SWAP = 0.49;
/** A change starts this far before the next product's step, and lasts this long, in steps. */
const LEAD = 0.3;
const SPAN = 0.5;
/** How far into its step a product is fully shown; jumps land here. */
const REST = 0.6;
/** Seconds for a direct jump to another product, however far away. */
const JUMP = 1.1;

const clamp = gsap.utils.clamp(0, 1);
const part = (value: number, from: number, to: number) => clamp((value - from) / (to - from));
const out = (t: number) => 1 - (1 - t) ** 3;
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

type Spot = { x: number; y: number; h: number };

/** Layout position inside a parent, ignoring transforms. */
function spot(el: HTMLElement, root: HTMLElement): Spot {
  let x = el.offsetWidth / 2;
  let y = el.offsetHeight;
  for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, h: el.offsetHeight };
}

function collect(article: HTMLElement) {
  const all = (name: string) => [...article.querySelectorAll<HTMLElement>(`[data-part="${name}"]`)];
  const pack = all("pack")[0]!;
  return { article, pack, floats: all("float"), card: all("card")[0]!, lines: all("line"), rest: all("rest"), features: all("feature") };
}

/**
 * Drives the pinned scene. Position `s` counts products: 0 is the first, -1 is the top of
 * the page, and between -1 and 0 the hero's pack travels to its place here.
 */
export function createFloodStage(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>(".floods-stage")!;
  const base = section.querySelector<HTMLElement>(".flood-base")!;
  const hero = document.getElementById("top")!;
  const items = [...section.querySelectorAll<HTMLElement>("article")].map(collect);

  let start = 0;
  let unit = 1;
  let heroH = 1;
  let vh = 1;
  let here: Spot[] = [];
  let there: Spot[] = [];

  const measure = () => {
    vh = innerHeight;
    start = section.getBoundingClientRect().top + scrollY;
    unit = Math.max(1, (section.offsetHeight - stage.offsetHeight) / COUNT);
    heroH = Math.max(1, start);
    here = items.map((it) => spot(it.pack, stage));
    const arc = hero.querySelector<HTMLElement>(".arc")!;
    there = [...arc.querySelectorAll<HTMLElement>(".pack")].map((p) => ({
      x: innerWidth / 2,
      y: arc.offsetTop,
      h: p.offsetHeight,
    }));
    dirty = true;
  };

  const target = () => {
    const y = scrollY - start;
    return y < 0 ? Math.max(-1, y / heroH) : Math.min(COUNT, y / unit);
  };
  const indexAt = (s: number) => Math.max(0, Math.min(COUNT - 1, Math.floor(s + LEAD - SWAP * SPAN)));

  let dirty = true;
  measure();
  let s = target();
  let jump: { from: number; to: number; t: number; asked?: boolean } | null = null;
  /** A product someone asked for by name; the change goes straight to it. */
  let aim: number | null = null;
  let shownNow = -1;
  let lastE = "";

  const render = (time: number) => {
    let from = indexAt(s);
    let to = from;
    let t = 0;
    let reveal: number;
    if (jump) {
      ({ from, to } = jump);
      t = inOut(jump.t);
      reveal = part(jump.t, 0.55, 1);
    } else {
      const next = Math.floor(s + LEAD);
      const into = (s - (next - LEAD)) / SPAN;
      if (next >= 1 && next < COUNT && into > 0 && into < 1) {
        from = next - 1;
        to = next;
        t = into;
      }
      reveal = 1;
    }
    const shown = t < SWAP ? from : to;
    if (!jump) reveal = shown === 0 ? part(s, -0.25, 0.25) : part(s, shown - 0.02, shown + 0.48);

    // The new liquid climbs through the old one, on the canvas behind.
    const edge = 1.3 - 2.9 * t;
    liquid.flood.from = products[from]!.liquid;
    liquid.flood.to = products[to]!.liquid;
    liquid.flood.edge = edge;
    const moving = from !== to;

    const q = clamp(s + 1); // 0 at the top of the page, 1 once pinned
    base.style.setProperty("--base", `var(--color-liquid-${products[shown]!.liquid})`);
    base.style.transform = `translate3d(0, ${((1.04 - 1.6 * q) * vh).toFixed(1)}px, 0)`;
    stage.style.visibility = s <= -0.999 && !jump ? "hidden" : "visible";
    hero.dataset.handed = String(scrollY > 0 && s > -0.999);

    // On the way from the hero, the pack may have to become the first product.
    const active = Number(hero.dataset.active ?? 0);
    const travel = inOut(q);
    const lead = q < 1 && !jump ? (q < 0.5 ? active : 0) : shown;

    items.forEach((it, i) => {
      const on = i === lead;
      it.article.dataset.on = String(on);
      if (!on) return;

      const a = here[i]!;
      const b = there[i]!;
      let turn = 0;
      if (q < 1 && active !== 0) turn = q < 0.5 ? part(q, 0.25, 0.5) * 90 : -90 + out(part(q, 0.5, 0.8)) * 90;
      if (moving) turn = t < SWAP ? part(t, 0.08, SWAP) ** 2 * 90 : -90 + out(part(t, SWAP, 0.95)) * 90;
      const blur = (Math.abs(turn) / 90) ** 2 * 12;
      const rock = Math.sin(time * 1.1) * travel;
      const bob = Math.sin(time * 1.7 + 1) * travel;
      const lift = moving ? Math.sin(Math.PI * t) * -0.04 * vh : 0; // The liquid picks it up.
      const held = 1 - travel; // How much of the hero's pose is left.
      const x = (b.x - a.x) * held;
      const y = (b.y - a.y) * held + pose.bob * held + bob * vh * 0.009 + lift;
      const scale = 1 + (b.h / a.h - 1) * held;
      it.pack.style.filter = blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : "";
      it.pack.style.opacity = gsap.utils.clamp(0, 1, (88 - Math.abs(turn)) / 30).toFixed(3); // Never seen edge-on.
      it.pack.style.transform =
        `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(1400px) ` +
        `rotateX(${(pose.tip * held).toFixed(2)}deg) rotateY(${(turn + rock * 5 + pose.turn * held).toFixed(2)}deg) ` +
        `rotate(${(rock * 1.4 + HERO_TILT * held).toFixed(2)}deg) scale(${scale.toFixed(4)})`;

      const r = q < 1 && i !== 0 ? 0 : reveal;
      // What floats around the pack bursts out from behind it, and is drawn in again.
      const away = moving && t < SWAP ? part(t, 0.05, SWAP - 0.05) : 0;
      it.floats.forEach((el, n) => {
        const k = out(part(r, n * 0.05, 0.55 + n * 0.05)) * (1 - away * away);
        const dx = a.x - (el.offsetLeft + el.offsetWidth / 2);
        const dy = a.y - a.h / 2 - (el.offsetTop + el.offsetHeight / 2);
        const drift = Math.sin(time * (0.7 + n * 0.13) + n * 2);
        el.style.opacity = String(part(k, 0.1, 0.6));
        el.style.transform = `translate3d(${(dx * (1 - k)).toFixed(1)}px, ${(dy * (1 - k) + drift * 12).toFixed(1)}px, 0) rotate(${(drift * 9 + (1 - k) * 90 + n * 40).toFixed(1)}deg) scale(${(0.15 + 0.85 * k).toFixed(3)})`;
      });
      const c = out(part(r, 0.1, 0.55));
      it.card.style.opacity = String(c);
      it.card.style.transform = `translate3d(0, ${((1 - c) * 60).toFixed(1)}px, 0)`;
      it.lines.forEach((line, n) => {
        const k = out(part(r, n * 0.09, n * 0.09 + 0.36));
        line.style.opacity = String(k);
        line.style.transform = `translate3d(${((k - 1) * 14).toFixed(2)}%, 0, 0)`;
      });
      it.rest.forEach((el, n) => {
        const k = out(part(r, 0.24 + n * 0.08, 0.56 + n * 0.08));
        el.style.opacity = String(k);
        el.style.transform = `translate3d(${((k - 1) * 40).toFixed(1)}px, 0, 0)`;
      });
      it.features.forEach((el, n) => {
        const k = out(part(r, 0.3 + n * 0.09, 0.6 + n * 0.09));
        el.style.opacity = String(k);
        el.style.transform = `translate3d(${((1 - k) * 24).toFixed(1)}px, 0, 0)`;
      });
    });

    if (shown !== shownNow) {
      shownNow = shown;
      section.dataset.active = String(shown);
      section.dispatchEvent(new CustomEvent("flood", { detail: shown }));
    }
    const e = `${from}${to}${edge.toFixed(2)}${q.toFixed(2)}`;
    if (e !== lastE) {
      lastE = e;
      notifyMove();
    }
  };

  const tick = (time: number, delta: number) => {
    const y = scrollY;
    if (y > start + unit * COUNT + vh * 1.2 && s >= COUNT && !jump && !dirty) return;
    dirty = false;

    const goal = target();
    const dt = Math.min(delta, 100) / 1000;
    if (aim !== null && !jump) {
      const from = indexAt(s);
      if (from !== aim) jump = { from, to: aim, t: 0, asked: true };
      aim = null;
    }
    if (jump) {
      // Still at the start: follow a scroll that is on its way further.
      if (!jump.asked && jump.t < 0.25 && goal > 0 && indexAt(goal) !== jump.from) jump.to = indexAt(goal);
      jump.t += (dt / JUMP) * (goal < -0.3 ? 3 : 1);
      if (jump.t >= 1) {
        s = Math.max(jump.to + 0.2, Math.min(jump.to + 1 - LEAD, goal));
        jump = null;
        if (goal < 0) s = goal;
      }
    } else if (Math.abs(goal - s) > 1.4 && goal > -0.3) {
      // Far away: one change straight there, not a flicker through every colour between.
      const from = indexAt(s);
      const to = indexAt(goal);
      if (from === to || s <= -0.9) s = goal;
      else jump = { from, to, t: 0 };
    } else if (goal < 0 && s > 0.7) {
      jump = { from: indexAt(s), to: 0, t: 0 };
      if (jump.from === 0) {
        jump = null;
        s = goal;
      }
    } else {
      s += (goal - s) * (1 - Math.exp(-dt / 0.16));
      if (Math.abs(goal - s) < 0.0005) s = goal;
    }
    render(time);
  };

  const goTo = (index: number) => {
    if (scrollY >= start - 1) aim = index;
    scrollToY(start + (index + REST) * unit);
  };

  // Reaching a hidden product with the keyboard brings it on.
  const onFocus = (e: FocusEvent) => {
    const index = items.findIndex((it) => it.article.contains(e.target as Node));
    if (index >= 0 && index !== shownNow) goTo(index);
  };
  section.addEventListener("focusin", onFocus);
  const observer = new ResizeObserver(measure);
  observer.observe(section);
  observer.observe(hero);
  window.addEventListener("resize", measure);
  gsap.ticker.add(tick);

  return {
    goTo,
    stop() {
      gsap.ticker.remove(tick);
      observer.disconnect();
      window.removeEventListener("resize", measure);
      section.removeEventListener("focusin", onFocus);
      liquid.flood.from = liquid.flood.to = products[0]!.liquid;
      delete hero.dataset.handed;
      for (const el of section.querySelectorAll<HTMLElement>("[data-part], .floods-stage, .flood-base")) {
        el.removeAttribute("style");
      }
    },
  };
}
