"use client";

import { useEffect, useRef } from "react";
import { DropRail } from "@/components/DropRail";
import { PackStage } from "@/components/PackStage";
import { ProductLink } from "@/components/ProductLink";
import { products } from "@/content/products";
import type { createFloodStage } from "@/lib/flood-stage";
import { PINNED } from "@/lib/motion";

const colour = (i: number) => `var(--color-liquid-${products[Math.min(i, products.length - 1)]!.liquid})`;

/** Air inside the rising liquid: left %, top %, size in rem. */
const bubbles = [
  [6, 46, 2.2], [11, 63, 1], [17, 34, 1.4], [23, 55, 3.4], [29, 71, 1.6], [34, 41, 0.8], [40, 60, 1.2],
  [46, 31, 2], [51, 50, 1], [57, 67, 2.6], [63, 38, 1.4], [68, 57, 0.9], [74, 45, 3], [80, 70, 1.3],
  [85, 33, 1.1], [90, 53, 2], [95, 64, 0.8],
] as const;

/**
 * Six products. Pinned, they share one screen and each liquid rises through the last;
 * otherwise they are six sections. The layout is decided in CSS, the motion in
 * lib/flood-stage.ts, which loads after the first paint.
 */
export function Floods() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<ReturnType<typeof createFloodStage> | null>(null);

  useEffect(() => {
    const query = matchMedia(PINNED);
    let gone = false;
    const sync = async () => {
      const { createFloodStage } = await import("@/lib/flood-stage");
      if (gone || !root.current) return;
      if (query.matches) stage.current ??= createFloodStage(root.current);
      else {
        stage.current?.stop();
        stage.current = null;
      }
    };
    void sync();
    query.addEventListener("change", sync);
    return () => {
      gone = true;
      query.removeEventListener("change", sync);
      stage.current?.stop();
      stage.current = null;
    };
  }, []);

  return (
    <section
      ref={root}
      aria-label="Six products"
      data-scene-tone="rose"
      data-when="pinned"
      className="floods relative"
    >
      <DropRail onPick={(i) => (stage.current ? (stage.current.goTo(i), true) : false)} />
      <div className="floods-stage">
        <div className="flood-base" aria-hidden="true" />
        {products.map((p, i) => (
          <article
            key={p.slug}
            id={`flood-${p.slug}`}
            data-tone={p.liquid}
            data-scene-tone={p.liquid}
            data-when="flowing"
            data-on={i === 0}
            data-late={i === 0 ? "" : undefined}
            style={{ "--prev": i === 0 ? "var(--hero-tone)" : colour(i - 1), "--next": colour(i + 1) } as React.CSSProperties}
            className="flood scene gutter relative grid min-h-svh content-start overflow-clip pt-32 pb-[26svh] md:min-h-[130svh] md:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] md:content-center md:items-center md:py-[18svh]"
          >
            <div className="flood-visual relative grid h-[42svh] min-h-72 place-items-center pr-8 [--pack-h:max(17rem,40svh)] md:order-2 md:h-auto md:pr-16 md:[--pack-h:min(66svh,48vw)]">
              <span className="absolute top-1/2 left-[46%] -translate-x-1/2 -translate-y-1/2 md:left-[45%]">
                <span
                  aria-hidden="true"
                  data-part="numeral"
                  className="numeral block text-[min(44svh,54vw)] md:text-[min(54svh,27vw)]"
                >
                  {p.no}
                </span>
              </span>
              <span data-part="pack" className="relative block">
                <PackStage product={p} decorative gloss />
              </span>
            </div>

            <div className="flood-copy relative mt-8 max-md:pr-9 md:order-1 md:mt-0">
              <h2>
                <span className="flood-name type-display block text-[clamp(3rem,8.6vw,9rem)] uppercase">
                  {p.name.split(" ").map((w) => (
                    <span key={w} data-part="line" className="block">{w} </span>
                  ))}
                </span>
                <span data-part="rest" className="flood-variant mt-4 block text-[1.375rem] leading-tight font-[650]">{p.variant}</span>
              </h2>
              <p data-part="rest" className="flood-text mt-3 max-w-[46ch]">{p.description}</p>
              <ul className="flood-features mt-4 grid max-w-[40rem] gap-x-10 font-[600] sm:grid-cols-2">
                {p.features.map((f) => (
                  <li key={f} data-part="feature" className="flex gap-2.5">
                    <span className="flood-bubble" aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div data-part="rest">
                <ProductLink slug={p.slug} className="btn btn-main mt-6">
                  View details<span className="sr-only">{`: ${p.name}, ${p.variant}`}</span>
                </ProductLink>
              </div>
            </div>
          </article>
        ))}
        <div className="flood-crest" aria-hidden="true">
          {bubbles.map(([x, y, size]) => (
            <span key={x} style={{ left: `${x}%`, top: `${y}%`, width: `${size}rem`, height: `${size}rem` }} />
          ))}
        </div>
      </div>
    </section>
  );
}
