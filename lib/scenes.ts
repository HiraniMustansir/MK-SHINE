import { blendLab, liquid, toneHex, type Tone } from "@/lib/liquid";
import { PINNED } from "@/lib/motion";

type Scene = { el: HTMLElement; top: number; bottom: number };
/** A colour and the page position where it takes over from the one before. */
export type Layer = { tone: Tone; top: number };

/** Half the height of the band in which one scene's colour turns into the next. */
export const BAND = 0.26;

/**
 * Where each coloured scene starts, in page pixels. Measured only when the layout
 * changes, so nothing has to read layout while scrolling.
 */
export function watchScenes(onChange?: () => void) {
  // Pinned, the six products are one scene whose colour changes; otherwise they are six.
  const query = matchMedia(PINNED);
  const find = () =>
    [...document.querySelectorAll<HTMLElement>("main [data-scene-tone]")].filter(
      (el) => el.dataset.when === undefined || (el.dataset.when === "pinned") === query.matches,
    );
  let els = find();
  let scenes: Scene[] = [];
  const measure = () => {
    scenes = els.map((el) => {
      const box = el.getBoundingClientRect();
      // `data-late` holds the blend back so it stays out of the scene above.
      const top = box.top + window.scrollY + (el.dataset.late === undefined ? 0 : innerHeight * BAND);
      return { el, top, bottom: box.bottom + window.scrollY };
    });
  };
  const update = () => {
    els = find();
    measure();
    onChange?.();
  };
  measure();
  const observer = new ResizeObserver(update);
  for (const el of document.querySelectorAll("main [data-scene-tone]")) observer.observe(el);
  window.addEventListener("resize", update);

  const layers = (): Layer[] => {
    const y = window.scrollY;
    const h = innerHeight;
    return scenes.flatMap((s): Layer[] => {
      if (s.el.classList.contains("drop-track") && liquid.foamAt !== null) {
        // The foam rises in a stage that stays put while its track scrolls by.
        const stage = Math.min(Math.max(y, s.top), s.bottom - h);
        return [{ tone: "navy", top: s.top }, { tone: "foam", top: stage + h * liquid.foamAt }];
      }
      if (s.el.dataset.when !== "pinned") return [{ tone: s.el.dataset.sceneTone as Tone, top: s.top }];
      // On the way in, the first colour climbs faster than the page, and is in place when it pins.
      const { from, to, edge } = liquid.flood;
      const q = Math.min(1, y / Math.max(1, s.top));
      const list: Layer[] = [{ tone: from, top: q < 1 ? y + h * (1.3 - 1.6 * q) : s.top - h * 0.3 }];
      if (from !== to) list.push({ tone: to, top: y + h * edge });
      return list;
    });
  };

  return {
    layers,
    /** Where the last liquid scene ends, in page pixels. */
    get end() {
      return scenes.at(-1)?.bottom ?? 0;
    },
    /** The tone behind a point, given as its distance from the top of the window. */
    toneAt(y: number): Tone {
      const page = y + window.scrollY;
      const list = layers();
      return (list.findLast((s) => s.top <= page) ?? list[0])?.tone ?? "foam";
    },
    /** The blended colour behind a point, as CSS, following the canvas. */
    colourAt(y: number): string {
      const page = y + window.scrollY;
      const band = innerHeight * BAND;
      const list = layers();
      const next = list.findIndex((s, i) => i > 0 && Math.abs(s.top - page) < band);
      if (next < 0) return toneHex[this.toneAt(y)];
      const t = (page - list[next]!.top + band) / (band * 2);
      return blendLab(list[next - 1]!.tone, list[next]!.tone, t * t * (3 - 2 * t));
    },
    stop() {
      observer.disconnect();
      window.removeEventListener("resize", update);
    },
  };
}

const movers = new Set<() => void>();
/** For scenes that move without the page scrolling. */
export const notifyMove = () => movers.forEach((run) => run());

/** Runs once per frame at most, while anything moves. Returns its own clean-up. */
export function onScrollFrame(run: () => void) {
  let frame = 0;
  const request = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      run();
    });
  };
  window.addEventListener("scroll", request, { passive: true });
  movers.add(request);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", request);
    movers.delete(request);
  };
}
