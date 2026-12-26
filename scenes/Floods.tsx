"use client";

import { useEffect, useRef } from "react";
import { DropRail } from "@/components/DropRail";
import { PackStage } from "@/components/PackStage";
import { ProductLink } from "@/components/ProductLink";
import { products } from "@/content/products";
import { floats } from "@/lib/floats";
import type { createFloodStage } from "@/lib/flood-stage";
import { PINNED } from "@/lib/motion";

const colour = (i: number) => `var(--color-liquid-${products[Math.min(i, products.length - 1)]!.liquid})`;

/** Two in front of the pack, two behind it (app/globals.css). */
const around = ["a1", "a2", "a3", "a4"];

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
      <div className="floods-track">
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
              className="flood scene gutter relative overflow-clip"
            >
              <div className="flood-visual">
                {around.map((name, n) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={name}
                    src={floats[p.liquid].near[n % 3]}
                    alt=""
                    loading="lazy"
                    data-part="float"
                    className={`float ${name}`}
                  />
                ))}
                <span data-part="pack" className="relative z-[1] block">
                  <PackStage product={p} decorative shadow={false} />
                </span>
              </div>

              <div className="flood-copy">
                <h2>
                  <span className="flood-name type-display block">
                    {p.name.split(" ").map((w) => (
                      <span key={w} data-part="line" className="lg:block">{w} </span>
                    ))}
                  </span>
                  <span data-part="rest" className="mt-3 block text-[1.125rem] font-[600] lg:mt-6 lg:text-[1.375rem]">{p.variant}</span>
                </h2>
                <p data-part="rest" className="flood-text mt-3 max-w-[25rem] text-soft">{p.description}</p>
              </div>

              <div data-part="card" className="flood-card glass">
                <h3 className="text-[0.9375rem] text-soft max-lg:sr-only">Key features</h3>
                <ul className="flood-features">
                  {p.features.map((f) => (
                    <li key={f} data-part="feature">
                      <svg viewBox="0 0 20 20" className="mt-[0.2em] h-[1.05em] shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m4 10.5 4 4 8-9" />
                      </svg>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <p className="border-t border-white/15 pt-4 text-soft max-lg:hidden">Pack sizes: <span className="text-white">{p.sizes.join(", ")}</span></p>
                <ProductLink slug={p.slug} className="btn btn-main w-full">
                  View details<span className="sr-only">{`: ${p.name}, ${p.variant}`}</span>
                </ProductLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
