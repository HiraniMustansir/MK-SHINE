"use client";

import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";

const links = [
  { href: "#range", label: "Products" },
  { href: "#about", label: "About" },
  { href: "#contact", label: "Contact" },
];

/** Takes the colour of the scene under it, hides on the way down, returns on the way up. */
export function Header() {
  const [tone, setTone] = useState("rose");
  const [hidden, setHidden] = useState(false);
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const scenes = [...document.querySelectorAll<HTMLElement>("main [data-scene-tone]")];
    let last = window.scrollY;
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      const under = scenes.findLast((s) => s.getBoundingClientRect().top <= 36);
      if (under?.dataset.sceneTone) setTone(under.dataset.sceneTone);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 120 && !menu.current?.open);
        last = y;
      }
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const closeMenu = () => {
    if (menu.current) menu.current.open = false;
  };

  return (
    <header
      data-tone={tone}
      onFocus={() => setHidden(false)}
      className={`site-header surface fixed inset-x-0 top-0 z-40 ${hidden ? "-translate-y-full" : ""}`}
    >
      <div className="gutter flex h-16 items-center justify-between gap-4 md:grid md:h-[72px] md:grid-cols-[1fr_auto_1fr]">
        <a href="#top" className="flex min-h-11 items-center justify-self-start" aria-label="MK SHINE, back to top">
          <Logo className="text-[1.625rem]" />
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
