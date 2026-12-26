import type { Liquid } from "@/content/products";

const three = (name: string) => [1, 2, 3].map((n) => `/float/${name}-${n}.webp`);
const leaves = ["/float/leaf-1.webp", "/float/leaf-2.webp"];

/** What floats around each product, after its fragrance. Rendered for this site; decoration only. */
export const floats: Record<Liquid, { near: string[]; far: string[] }> = {
  rose: { near: three("petal"), far: leaves },
  lemon: { near: three("lemon"), far: leaves },
  "milk-rose": { near: three("blush"), far: leaves },
  gel: { near: three("lemon"), far: leaves },
  power: { near: three("power"), far: three("power") },
  aqua: { near: three("aqua"), far: three("aqua") },
};
