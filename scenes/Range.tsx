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
    <section id="range" data-tone="foam" data-scene-tone="foam" className="scene scene-late pt-28 pb-[30svh] md:pt-40"
      style={{ "--prev": "var(--color-liquid-aqua)", "--next": "var(--color-navy)" } as React.CSSProperties}
    >
      <div className="gutter">
        <h2 className="type-section">Our range at a glance</h2>
        <div role="group" aria-label="Filter products" className="mt-6 flex flex-wrap gap-x-7">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={f === filter}
              onClick={() => {
                setFilter(f);
                shelf.current?.scrollTo({ left: 0 });
              }}
              className="type-label min-h-12 min-w-11 text-left shadow-[inset_0_0_0_transparent] hover:shadow-[inset_0_-2px_0_var(--color-navy)] aria-pressed:shadow-[inset_0_-5px_0_var(--color-navy)]"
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
        className="no-bar mt-10 flex snap-x snap-mandatory overflow-x-auto [--pack-h:min(46svh,380px)] md:mt-14 md:grid md:grid-cols-2 md:gap-y-16 md:overflow-visible lg:grid-cols-3"
      >
        {shown.map((p) => (
          <li key={p.slug} className="w-[80%] shrink-0 snap-center md:w-auto">
            <ProductLink slug={p.slug} className="group block -outline-offset-4">
              {/* Each cell draws its piece of the shelf, so a row reads as one line. */}
              <span className="shelf-cell grid h-[calc(var(--pack-h)+1rem)] items-end justify-items-center border-b-[6px] border-navy">
                <span aria-hidden="true" data-tone={p.liquid} className="puddle" />
                <span className="shelf-pack">
                  <span className="shelf-lean">
                    <PackStage product={p} decorative />
                  </span>
                </span>
              </span>
              <span className="block px-5 pt-5 text-center">
                <span className="block text-[1.625rem] leading-tight font-[800] [font-stretch:115%] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
                  {p.name}
                </span>
                <span className="mt-1 block">{p.variant}</span>
                <span className="type-label mt-1 block">{p.sizes.join(", ")}</span>
              </span>
            </ProductLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
