"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { onScrollFrame, watchScenes } from "@/lib/scenes";

const links = [
  { href: "#range", label: "Products" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

/** Takes the colour of the scene under it, hides on the way down, returns on the way up. */
export function Header() {
  const [tone, setTone] = useState("rose");
  const [hidden, setHidden] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const root = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const read = () => {
      const y = window.scrollY;
      setTone(scenes.toneAt(36));
      root.current?.style.setProperty("--veil", scenes.colourAt(36));
      setAtTop(y < 24);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 120 && !menu.current?.open);
        last = y;
      }
    };
    const scenes = watchScenes(() => read());
    read();
    const off = onScrollFrame(read);
    // The hero changes colour without scrolling.
    const hero = document.getElementById("top");
    const observer = new MutationObserver(read);
    if (hero) observer.observe(hero, { attributeFilter: ["data-scene-tone"] });
    return () => {
      off();
      scenes.stop();
      observer.disconnect();
    };
  }, []);

  const closeMenu = () => {
    if (menu.current) menu.current.open = false;
  };

  return (
    <header
      ref={root}
      data-tone={tone}
      data-at-top={atTop}
      onFocus={() => setHidden(false)}
      className={`site-header tone-text fixed inset-x-0 top-0 z-40 ${hidden ? "-translate-y-full" : ""}`}
    >
      <div className="gutter flex h-16 items-center justify-between gap-4 md:grid md:h-[72px] md:grid-cols-[1fr_auto_1fr]">
        <a href="#top" className="flex min-h-11 items-center justify-self-start" aria-label="MK SHINE, back to top">
          <Logo small className="h-[58px] w-auto md:h-[66px]" />
        </a>
        <nav aria-label="Main" className="hidden gap-8 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="type-label flex min-h-11 items-center underline-offset-[6px] hover:underline">
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#contact" className="btn btn-main hidden justify-self-end md:inline-flex">
          Enquire
        </a>
        <details
          ref={menu}
          className="md:hidden"
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            closeMenu();
            menu.current?.querySelector("summary")?.focus();
          }}
        >
          <summary className="type-label flex min-h-11 cursor-pointer items-center px-2">Menu</summary>
          <nav aria-label="Main" data-tone="navy" className="surface gutter absolute inset-x-0 top-full grid pt-2 pb-6">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={closeMenu} className="type-section py-3">
                {l.label}
              </a>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
