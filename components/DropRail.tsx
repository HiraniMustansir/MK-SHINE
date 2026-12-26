"use client";

import { useEffect, useRef, useState } from "react";
import { products } from "@/content/products";
import { onScrollFrame, watchScenes } from "@/lib/scenes";

/** Six dots that show where you are in the six floods. */
export function DropRail({ onPick }: { onPick: (index: number) => boolean }) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const read = () => {
      const middle = scenes.toneAt(innerHeight / 2);
      const index = products.findIndex((p) => p.liquid === middle);
      const box = root.current?.getBoundingClientRect();
      if (box && box.top < innerHeight / 2 && index >= 0) setActive(index);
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
          className="skip-range text-link pointer-events-auto absolute"
        >
          Skip to all products
        </a>
        <nav aria-label="Jump to a product" className="glass pointer-events-auto absolute top-[29svh] right-1 -translate-y-1/2 rounded-full md:top-1/2 md:right-4">
          <ol>
            {products.map((p, i) => (
              <li key={p.slug}>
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
                  className="grid size-11 place-items-center"
                >
                  <span className={`block w-1.5 rounded-full transition-[height,background-color] duration-300 ${i === active ? "h-7 bg-accent" : "h-1.5 bg-white/55"}`} />
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </div>
  );
}
