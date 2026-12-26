import { liquid } from "@/lib/liquid";
import { gsap } from "@/lib/motion";
import { notifyMove } from "@/lib/scenes";

const clamp = gsap.utils.clamp(0, 1);
const part = (v: number, from: number, to: number) => clamp((v - from) / (to - from));

/** Seconds do not matter here, only order: when each pack lands, as a share of the scroll. */
const FALL = 0.17;
const firstLanding = 0.2;
const gap = 0.075;
/** How far each pack starts to the side, and how much it tumbles, on its way down. */
const throws = [
  { x: -34, spin: -300 },
  { x: 30, spin: 260 },
  { x: -18, spin: 210 },
  { x: 40, spin: -230 },
  { x: -42, spin: 280 },
  { x: 12, spin: -200 },
];

/** Packs fall into the bucket, foam rises over the rim, then covers the screen. */
export function startDrop(section: HTMLElement) {
  const track = section.querySelector<HTMLElement>(".drop-track")!;
  const packs = [...section.querySelectorAll<HTMLElement>("[data-drop-pack]")];
  const bubbles = [...section.querySelectorAll<SVGCircleElement>("[data-rim] circle")];
  const sheet = section.querySelector<HTMLElement>(".drop-foam")!;
  const bucket = section.querySelector<HTMLElement>("[data-bucket]")!;

  let top = 0;
  let length = 1;
  let vh = 1;
  let dirty = true;
  const measure = () => {
    vh = innerHeight;
    top = track.getBoundingClientRect().top + scrollY;
    length = Math.max(1, track.offsetHeight - track.firstElementChild!.clientHeight);
    dirty = true;
  };
  measure();
  // Packs begin to fall as the bucket comes into view, a little before the scene pins.
  const goal = () => clamp((scrollY - top + vh * 0.35) / (length + vh * 0.35));
  let p = goal();

  const render = () => {
    let shake = 0;
    packs.forEach((el, i) => {
      const land = firstLanding + i * gap;
      const t = (p - (land - FALL)) / FALL;
      const { x, spin } = throws[i]!;
      let dx = 0;
      let dy = 0;
      let turn = 0;
      if (t < 1) {
        const left = 1 - Math.max(0, t) ** 1.7; // Falls faster and faster.
        dy = -left * vh * 1.15;
        dx = left * x;
        turn = left * spin;
      } else {
        const after = (p - land) / 0.1;
        // One small hop, then still.
        if (after < 1) dy = -Math.sin(Math.PI * after) * (1 - after) * 34;
        // Each later landing knocks the ones already in.
        for (let n = i + 1; n < packs.length; n++) {
          const k = (p - (firstLanding + n * gap)) / 0.09;
          if (k > 0 && k < 1) {
            const push = Math.sin(k * Math.PI * 2) * (1 - k) * (6 - (n - i));
            turn += push * (i % 2 ? 0.9 : -0.9);
            dy += Math.abs(push) * 0.8;
          }
        }
      }
      if (t >= 1 && t < 1.35) shake += Math.sin(((t - 1) / 0.35) * Math.PI * 2) * (1.35 - t) * 2.6;
      el.style.transform = `translate3d(${dx.toFixed(1)}%, ${dy.toFixed(1)}px, 0) rotate(${turn.toFixed(2)}deg)`;
    });
    bucket.style.transform = `rotate(${shake.toFixed(2)}deg)`;

    // Foam swells over the rim, then runs down the side.
    bubbles.forEach((b, i) => {
      const k = part(p, 0.6 + (i % 7) * 0.012, 0.74 + (i % 7) * 0.012);
      const swell = 1 - (1 - k) ** 3;
      const run = part(p, 0.7, 0.95) * (i % 3) * 26;
      b.style.transform = `translateY(${((1 - swell) * 50 + run).toFixed(1)}px) scale(${(swell * (1 + part(p, 0.7, 0.95) * 0.35)).toFixed(3)})`;
    });

    const rise = part(p, 0.74, 1);
    const cover = rise * rise * (3 - 2 * rise);
    const from = 0.93; // A line of suds is always there for the bucket to stand in.
    const at = from * (1 - cover) - 0.12 * cover;
    sheet.style.transform = `translate3d(0, ${(at * vh).toFixed(1)}px, 0)`;
    // The canvas goes further up, so its mist has left the screen too by the end.
    liquid.foamAt = at + 0.05 - 0.35 * cover;
  };

  const tick = (_: number, delta: number) => {
    const g = goal();
    const away = scrollY < top - vh * 1.4 || scrollY > top + length + vh * 1.2;
    if (g === p && !dirty) return;
    dirty = false;
    p = away ? g : p + (g - p) * (1 - Math.exp(-Math.min(delta, 100) / 160));
    if (Math.abs(g - p) < 0.0005) p = g;
    render();
    notifyMove();
  };
  const observer = new ResizeObserver(measure);
  observer.observe(track);
  observer.observe(document.body);
  window.addEventListener("resize", measure);
  gsap.ticker.add(tick);
  return () => {
    gsap.ticker.remove(tick);
    observer.disconnect();
    window.removeEventListener("resize", measure);
    liquid.foamAt = null;
    for (const el of [...packs, ...bubbles, sheet, bucket]) el.style.transform = "";
  };
}
