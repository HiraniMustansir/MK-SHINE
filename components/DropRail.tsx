"use client";

import { useEffect, useState } from "react";
import { products } from "@/content/products";

/** Six liquid drops that show where you are in the six floods. */
export function DropRail() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(products.findIndex((p) => `flood-${p.slug}` === e.target.id));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const p of products) {
      const el = document.getElementById(`flood-${p.slug}`);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div data-tone={products[active]!.liquid} className="rail pointer-events-none absolute inset-0 z-20 text-on-tone">
      <div className="sticky top-0 h-svh">
      <a href="#range" className="text-link gutter pointer-events-auto absolute top-[76px] left-0 md:top-24">
        Skip to all products
      </a>
      <nav aria-label="Jump to a product" className="pointer-events-auto absolute top-[29svh] right-1 -translate-y-1/2 md:top-1/2 md:right-5">
        <ol>
          {products.map((p, i) => (
            <li key={p.slug}>
              <a
                href={`#flood-${p.slug}`}
                aria-label={`${p.name}, ${p.variant}`}
                aria-current={i === active ? "step" : undefined}
                className="grid size-11 place-items-center md:size-12"
              >
                <svg viewBox="0 0 24 32" className={i === active ? "h-8" : "h-5"} aria-hidden="true">
                  <path
                    d="M12 2C12 2 2.5 13.5 2.5 20.5a9.5 9.5 0 0 0 19 0C21.5 13.5 12 2 12 2Z"
                    fill={i <= active ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="2.5"
                  />
                </svg>
              </a>
            </li>
          ))}
        </ol>
      </nav>
      </div>
    </div>
  );
}
