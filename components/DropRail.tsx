"use client";

import { useEffect, useRef, useState } from "react";
import { products } from "@/content/products";
import { onScrollFrame, watchScenes } from "@/lib/scenes";

/** Six liquid drops that show where you are in the six floods. */
export function DropRail({ onPick }: { onPick: (index: number) => boolean }) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Each drop takes its colour from the liquid right behind it, so the rail
    // changes drop by drop while one colour blends into the next.
    const marks = [...(root.current?.querySelectorAll<HTMLElement>("[data-mark]") ?? [])];
    const read = () => {
      const middle = scenes.toneAt(innerHeight / 2);
      const index = products.findIndex((p) => p.liquid === middle);
      const box = root.current?.getBoundingClientRect();
      if (box && box.top < innerHeight / 2 && index >= 0) setActive(index);
      const centres = marks.map((m) => {
        const b = m.getBoundingClientRect();
        return b.top + b.height / 2;
      });
      marks.forEach((m, i) => {
        m.dataset.tone = scenes.toneAt(centres[i]!);
      });
    };
    const scenes = watchScenes();
    read();
    const off = onScrollFrame(read);
    return () => {
      off();
      scenes.stop();
    };
  }, []);

  return (
    <div ref={root} className="rail pointer-events-none absolute inset-0 z-20">
      <div className="sticky top-0 h-svh">
        <a
          href="#range"
          data-mark
          data-tone="rose"
          className="skip-range tone-text text-link pointer-events-auto absolute"
        >
          Skip to all products
        </a>
        <nav aria-label="Jump to a product" className="pointer-events-auto absolute top-[29svh] right-1 -translate-y-1/2 md:top-1/2 md:right-5">
          <ol>
            {products.map((p, i) => (
              <li key={p.slug} data-mark data-tone="rose" className="tone-text">
                <a
                  href={`#flood-${p.slug}`}
                  onClick={(e) => {
                    // Pinned, the products share one place, so the link has no spot to go to.
                    if (!onPick(i)) return;
                    e.preventDefault();
                    e.nativeEvent.stopPropagation();
                  }}
                  aria-label={`${p.name}, ${p.variant}`}
                  aria-current={i === active ? "step" : undefined}
                  className="grid size-11 place-items-center md:size-12"
                >
                  <svg viewBox="0 0 24 32" className={`h-8 transition-transform duration-200 ${i === active ? "" : "scale-[0.62]"}`} aria-hidden="true">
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
