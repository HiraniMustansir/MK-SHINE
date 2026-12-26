import type { Liquid } from "@/content/products";

export type Tone = Liquid | "foam" | "navy";

export const toneHex: Record<Tone, string> = {
  navy: "#0a1e4a",
  foam: "#eef7fb",
  rose: "#d3145f",
  lemon: "#f4e04d",
  "milk-rose": "#f5c6da",
  gel: "#e3b21c",
  power: "#1b2fb3",
  aqua: "#35afdd",
};

type Lab = [number, number, number];

/** sRGB hex to OKLab, where the halfway point between two colours looks halfway. */
function oklab(hex: string): Lab {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Lab;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export const toneLab = Object.fromEntries(Object.entries(toneHex).map(([k, v]) => [k, oklab(v)])) as Record<Tone, Lab>;

/**
 * One liquid turning into another, as a CSS colour. A straight mix of opposite colours
 * (gold and blue) goes grey halfway, so the path bows out through the warm side instead.
 * Keep in step with blend() in the shader.
 */
export function blendLab(from: Tone, to: Tone, t: number): string {
  const [l1, a1, b1] = toneLab[from];
  const [l2, a2, b2] = toneLab[to];
  const gap = Math.hypot(a2 - a1, b2 - b1) || 1;
  const flip = b1 - b2 < 0 ? -1 : 1;
  const lost = 0.5 * (Math.hypot(a1, b1) + Math.hypot(a2, b2) - Math.hypot(a1 + a2, b1 + b2));
  const bow = (flip * lost * 2.4 * t * (1 - t)) / gap;
  const at = (x: number, y: number, extra = 0) => (x + (y - x) * t + extra).toFixed(4);
  return `oklab(${at(l1, l2)} ${at(a1, a2, (b1 - b2) * bow)} ${at(b1, b2, (a2 - a1) * bow)})`;
}

/** A colour spreading through the hero from a point on screen. */
export type Ripple = { tone: Tone; x: number; y: number; progress: number };

/**
 * What the scenes tell the one liquid canvas. Several ripples may overlap, so
 * changing product quickly never makes a colour jump.
 */
export const liquid = {
  heroBase: "rose" as Tone,
  ripples: [] as Ripple[],
  /**
   * The pinned products. `to` climbs through `from`; `edge` is the middle of the blend
   * between them, in window heights from the top.
   */
  flood: { from: "rose" as Tone, to: "rose" as Tone, edge: 1.3 },
  /** Where the foam stands over the bucket, in window heights from the top; null when it does not move. */
  foamAt: null as number | null,
  /** 0 is calm, 1 is stirred. Scenes push it up; the canvas lets it settle. */
  turbulence: 0,
};

export const MAX_RIPPLES = 3;

export function addRipple(tone: Tone, x: number, y: number): Ripple {
  while (liquid.ripples.length >= MAX_RIPPLES) settleOldest();
  const ripple = { tone, x, y, progress: 0 };
  liquid.ripples.push(ripple);
  liquid.turbulence = 1;
  return ripple;
}

function settleOldest() {
  const done = liquid.ripples.shift();
  if (done) liquid.heroBase = done.tone;
}

export function settleRipples() {
  while (liquid.ripples[0] && liquid.ripples[0].progress >= 1) settleOldest();
}
