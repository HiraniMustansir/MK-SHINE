"use client";

import { useEffect, useRef, useState } from "react";
import { Bubbles } from "@/components/Bubbles";
import { PackStage } from "@/components/PackStage";
import { products } from "@/content/products";
import { site } from "@/content/site";
import { floats } from "@/lib/floats";
import type { startHero } from "@/lib/hero-motion";
import { addRipple, toneHex } from "@/lib/liquid";
import { gsap, motion, MOTION_OK, useGSAP } from "@/lib/motion";
import { openPanel } from "@/lib/panel";

const COUNT = products.length;
const AUTOPLAY = 5;
const PAGE = 3;
const wrap = (n: number) => ((n % COUNT) + COUNT) % COUNT;

/** Where things float: layer, kind, class with place and size (app/globals.css). */
const near = ["n1", "n2", "n3", "n4", "n5", "n6"];
const behind = ["n7", "n8", "n9"];
const far = ["f1", "f2", "f3", "f4"];

function Floats({ names, depth, kind }: { names: string[]; depth: number; kind: "near" | "far" }) {
  const set = floats[products[0]!.liquid][kind];
  return (
    <div className="floats" data-depth={depth} data-front={depth > 0} aria-hidden="true">
      {names.map((n, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={n} src={set[i % set.length]} alt="" data-float={kind} className={`float ${n}`} draggable={false} />
      ))}
    </div>
  );
}

export function Hero() {
  /** The product asked for, and the one whose pack is on screen; they differ during a spin. */
  const [active, setActive] = useState(0);
  const [pack, setPack] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [canPlay, setCanPlay] = useState(false);
  const root = useRef<HTMLElement>(null);
  const arc = useRef<HTMLUListElement>(null);
  const wanted = useRef(0);
  const swiped = useRef(false);
  const stage = useRef<ReturnType<typeof startHero> | null>(null);
  const spin = useRef({ turn: 0, blur: 0, leaving: false });

  const { contextSafe } = useGSAP({ scope: root });

  useEffect(() => {
    const query = matchMedia(MOTION_OK);
    let gone = false;
    const sync = async () => {
      const { startHero } = await import("@/lib/hero-motion");
      if (gone || !root.current) return;
      if (query.matches) stage.current ??= startHero(root.current, products[0]!.liquid);
      else {
        stage.current?.stop();
        stage.current = null;
      }
      setCanPlay(query.matches);
      setPlaying(query.matches);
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

  const show = contextSafe((index: number, from?: { x: number; y: number }) => {
    if (index === wanted.current) return;
    const direction = wrap(index - wanted.current) <= COUNT / 2 ? 1 : -1;
    wanted.current = index;
    setActive(index);
    const { liquid: tone } = products[index]!;
    document.documentElement.style.setProperty("--hero-tone", toneHex[tone]);
    const ripple = addRipple(tone, from?.x ?? innerWidth / 2, (from?.y ?? innerHeight / 2) + scrollY);
    if (!matchMedia(MOTION_OK).matches) {
      ripple.progress = 1;
      setPack(index);
      return;
    }
    gsap.to(ripple, { progress: 1, ...motion.liquid });
    stage.current?.change(tone);

    // The pack spins away, and the next one spins in. Asked again meanwhile, it only changes its mind.
    const s = spin.current;
    if (s.leaving) return;
    const draw = () => {
      arc.current?.style.setProperty("--spin", s.turn.toFixed(1));
      arc.current?.style.setProperty("--blur", `${s.blur.toFixed(1)}px`);
      // Gone just before it is edge-on, where a flat picture would show as a line.
      arc.current?.style.setProperty("--seen", Math.min(1, (88 - Math.abs(s.turn)) / 30).toFixed(3));
    };
    s.leaving = true;
    gsap.killTweensOf(s);
    gsap.to(s, {
      turn: direction * 90,
      blur: 14,
      duration: 0.45,
      ease: "power2.in",
      onUpdate: draw,
      onComplete: () => {
        s.leaving = false;
        s.turn = direction * -90;
        draw();
        setPack(wanted.current);
        gsap.to(s, { turn: 0, duration: 1.2, ease: "back.out(1.1)", onUpdate: draw });
        gsap.to(s, { blur: 0, duration: 0.55, ease: "power2.out" });
      },
    });
  });
  const step = (by: number) => show(wrap(wanted.current + by));

  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  // Autoplay, only while the hero is what people look at.
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      if (scrollY < 8 && !document.hidden && !document.querySelector("dialog[open]")) stepRef.current(1);
    }, AUTOPLAY * 1000);
    return () => window.clearInterval(timer);
  }, [playing]);

  // Arrow keys work as soon as the page opens, and whenever focus is in the hero.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const focus = document.activeElement;
      // A click on the page puts focus on <main>, which counts as nowhere in particular.
      const nowhere = focus === document.body || focus?.id === "main";
      if (!(nowhere && scrollY < 40) && !root.current?.contains(focus)) return;
      e.preventDefault();
      setPlaying(false);
      stepRef.current(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    swiped.current = false;
    const x = e.clientX;
    const move = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId || swiped.current || Math.abs(m.clientX - x) < 45) return;
      swiped.current = true;
      setPlaying(false);
      stepRef.current(m.clientX < x ? 1 : -1);
    };
    const end = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  const tone = products[active]!.liquid;
  const page = Math.floor(active / PAGE);

  return (
    <section
      ref={root}
      id="top"
      data-tone={tone}
      data-scene-tone={tone}
      data-active={pack}
      className="hero scene gutter relative overflow-clip"
      style={{ "--next": "var(--tone)" } as React.CSSProperties}
    >
      <Bubbles />
      <Floats names={far} depth={-15} kind="far" />
      <Floats names={behind} depth={-30} kind="near" />

      <div className="hero-copy">
        <h1 className="hero-title">
          <span>
            Powerful <br className="max-lg:hidden" />
            Cleaning,{" "}
          </span>
          <span className="hero-title-end">
            Lasting <br className="max-lg:hidden" />
            Freshness.
          </span>
        </h1>
        <p className="max-w-[25rem] text-soft max-lg:mt-3 lg:mt-8 lg:text-[1.125rem]">
          Cleaning products for homes, retail shops and commercial use.
        </p>
        <div className="hero-actions">
          <a href="#range" className="btn btn-main">See the range</a>
          <a href="#contact" className="btn btn-second">Enquire</a>
        </div>
        <p className="hero-badge">
          <span className="glass grid size-12 place-items-center rounded-xl" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
              <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
              <circle cx="12" cy="9.5" r="2.4" />
            </svg>
          </span>
          <span>
            <span className="block text-[0.8125rem] text-soft">Manufactured and marketed from</span>
            <span className="block text-[0.9375rem] font-[600]">{site.area}</span>
          </span>
        </p>
      </div>

      <ul ref={arc} aria-label="Product on show" className="arc" onPointerDown={onPointerDown}>
        {products.map((p, i) => (
          <li key={p.slug} data-on={i === pack}>
            <a
              href={`/?product=${p.slug}`}
              data-product={p.slug}
              draggable={false}
              className="block"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                if (swiped.current) return;
                setPlaying(false);
                openPanel(p.slug, e.currentTarget);
              }}
            >
              <PackStage product={p} eager={i === 0} shadow={false} />
            </a>
          </li>
        ))}
      </ul>

      <Floats names={near} depth={60} kind="near" />

      <div className="hero-side">
        <ul className="hero-cards" aria-label="The MK SHINE range">
          {products.map((p, i) => (
            <li key={p.slug} hidden={Math.floor(i / PAGE) !== page}>
              <button
                type="button"
                data-pick={p.slug}
                data-tone={p.liquid}
                aria-pressed={i === active}
                className="mini glass"
                onClick={(e) => {
                  setPlaying(false);
                  show(i, e.detail ? { x: e.clientX, y: e.clientY } : undefined);
                }}
              >
                <PackStage product={p} decorative shadow={false} />
                <span className="block text-[0.8125rem] leading-tight font-[600]">{p.name}</span>
                <span className="mt-0.5 block text-[0.75rem] leading-tight text-soft">{p.variant}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="hero-arrows">
          {canPlay && (
            <button
              type="button"
              onClick={() => setPlaying((v) => !v)}
              className="round glass"
              aria-label={playing ? "Pause the carousel" : "Play the carousel"}
            >
              <svg viewBox="0 0 24 24" className="h-4" fill="currentColor" aria-hidden="true">
                {playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4v16l13-8z" />}
              </svg>
            </button>
          )}
          {([-1, 1] as const).map((by) => (
            <button
              key={by}
              type="button"
              className="round glass"
              aria-label={by < 0 ? "Previous product" : "Next product"}
              onClick={() => {
                setPlaying(false);
                step(by);
              }}
            >
              <svg viewBox="0 0 24 24" className="h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={by < 0 ? "M19 12H5m6-6-6 6 6 6" : "M5 12h14m-6-6 6 6-6 6"} />
              </svg>
            </button>
          ))}
        </div>
        {/* Silent while it plays by itself. */}
        <p role="status" className="sr-only">
          {playing ? "" : `${products[active]!.name}, ${products[active]!.variant}`}
        </p>
      </div>
    </section>
  );
}
