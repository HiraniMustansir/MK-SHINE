import { blendLab, toneHex, type Tone } from "@/lib/liquid";

type Scene = { el: HTMLElement; top: number; bottom: number };

/** Half the height of the band in which one scene's colour turns into the next. */
export const BAND = 0.26;

/**
 * Where each coloured scene starts, in page pixels. Measured only when the layout
 * changes, so nothing has to read layout while scrolling.
 */
export function watchScenes(onChange?: () => void) {
  const els = [...document.querySelectorAll<HTMLElement>("main [data-scene-tone]")];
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
    measure();
    onChange?.();
  };
  measure();
  const observer = new ResizeObserver(update);
  for (const el of els) observer.observe(el);
  window.addEventListener("resize", update);

  return {
    get list() {
      return scenes;
    },
    /** The tone behind a point, given as its distance from the top of the window. */
    toneAt(y: number): Tone {
      const page = y + window.scrollY;
      return ((scenes.findLast((s) => s.top <= page) ?? scenes[0])?.el.dataset.sceneTone ?? "foam") as Tone;
    },
    /** The blended colour behind a point, as CSS, following the canvas. */
    colourAt(y: number): string {
      const page = y + window.scrollY;
      const band = innerHeight * BAND;
      const tone = (s?: Scene) => (s?.el.dataset.sceneTone ?? "foam") as Tone;
      const next = scenes.findIndex((s, i) => i > 0 && Math.abs(s.top - page) < band);
      if (next < 0) return toneHex[this.toneAt(y)];
      const t = (page - scenes[next]!.top + band) / (band * 2);
      return blendLab(tone(scenes[next - 1]), tone(scenes[next]), t * t * (3 - 2 * t));
    },
    stop() {
      observer.disconnect();
      window.removeEventListener("resize", update);
    },
  };
}

/** Runs once per frame at most, while scrolling. Returns its own clean-up. */
export function onScrollFrame(run: () => void) {
  let frame = 0;
  const request = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      run();
    });
  };
  window.addEventListener("scroll", request, { passive: true });
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", request);
  };
}
