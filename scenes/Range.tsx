"use client";

import { useEffect, useRef, useState } from "react";
import { PackStage } from "@/components/PackStage";
import { ProductLink } from "@/components/ProductLink";
import { categories, products, type Category } from "@/content/products";

const filters: ("All" | Category)[] = ["All", ...categories];

export function Range() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const shelf = useRef<HTMLUListElement>(null);
  const last = useRef(filter);
  const shown = products.filter((p) => filter === "All" || p.category === filter);

  useEffect(() => {
    if (last.current === filter) return;
    last.current = filter;
    // lib/range-motion.ts sets the new packs down on the shelf.
    shelf.current?.dispatchEvent(new Event("filter", { bubbles: true }));
  }, [filter]);

  return (
    <section id="range" data-tone="navy" data-scene-tone="navy" className="scene scene-late pt-28 pb-[24svh] md:pt-40"
      style={{ "--prev": "var(--color-liquid-aqua)", "--next": "var(--color-liquid-aqua)" } as React.CSSProperties}
    >
      <div className="gutter">
        <h2 className="type-section">Our range at a glance</h2>
        <div role="group" aria-label="Filter products" className="glass no-bar mt-8 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full p-1.5">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={f === filter}
              onClick={() => {
                setFilter(f);
                shelf.current?.scrollTo({ left: 0 });
              }}
              className="pill"
            >
              {f}
            </button>
          ))}
        </div>
        <p role="status" className="sr-only">
          {shown.length} {shown.length === 1 ? "product" : "products"} shown
        </p>
      </div>

      <ul
        ref={shelf}
        className="shelf gutter no-bar mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pt-24 md:mt-10 md:grid md:grid-cols-2 md:gap-x-5 md:gap-y-28 md:overflow-visible lg:grid-cols-3"
      >
        {shown.map((p) => (
          <li key={p.slug} className="w-[78%] shrink-0 snap-center md:w-auto">
            <ProductLink slug={p.slug} className="shelf-card glass group">
              <span aria-hidden="true" data-tone={p.liquid} className="glow" />
              <span className="shelf-pack">
                <span className="shelf-lean">
                  <PackStage product={p} decorative shadow={false} />
                </span>
              </span>
              <span className="relative flex items-end justify-between gap-4 p-6 pt-5">
                <span>
                  <span className="block text-[1.375rem] leading-tight font-[600] tracking-[-0.015em]">{p.name}</span>
                  <span className="mt-1 block text-soft">{p.variant}</span>
                </span>
                <span className="shrink-0 text-[0.9375rem] text-soft">{p.sizes.join(", ")}</span>
              </span>
            </ProductLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
