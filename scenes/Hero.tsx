"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FoamWipe } from "@/components/FoamWipe";
import { PackStage } from "@/components/PackStage";
import { products } from "@/content/products";
import { addRipple, toneHex } from "@/lib/liquid";
import { gsap, motion, MOTION_OK, useGSAP } from "@/lib/motion";
import { openPanel } from "@/lib/panel";

const COUNT = products.length;
const AUTOPLAY = 4;
const wrapIndex = (n: number) => ((n % COUNT) + COUNT) % COUNT;
/** Signed distance from the active pack, always the short way round. */
const wrapSide = (n: number) => ((((n + 3) % COUNT) + COUNT) % COUNT) - 3;

function place(side: number) {
  const away = Math.abs(side);
  return {
    "--side": side,
    "--away": away,
    "--turn": Math.max(-24, Math.min(24, side * -14)),
    zIndex: 10 - Math.round(away * 2),
    // The pack that jumps from one end of the arc to the other does so unseen.
    opacity: away > 2.6 ? Math.max(0, (3 - away) / 0.4) : 1,
  };
}

export function Hero() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [canPlay, setCanPlay] = useState(false);
  const root = useRef<HTMLElement>(null);
  const arc = useRef<HTMLUListElement>(null);
  const pos = useRef({ value: 0, target: 0 });
  const shown = useRef(0);
  const dragged = useRef(false);

  const { contextSafe } = useGSAP({ scope: root });

  const draw = useCallback(() => {
    arc.current?.querySelectorAll("li").forEach((li, i) => {
      const { zIndex, opacity, ...vars } = place(wrapSide(i - pos.current.value));
      for (const [k, v] of Object.entries(vars)) li.style.setProperty(k, String(v));
      li.style.zIndex = String(zIndex);
      li.style.opacity = String(opacity);
    });
  }, []);

  /** Makes a product the active one and lets its colour spread from a point. */
  const pour = contextSafe((index: number, from?: { x: number; y: number }) => {
    if (index === shown.current) return;
    shown.current = index;
    setActive(index);
    const { liquid: tone } = products[index]!;
    document.documentElement.style.setProperty("--hero-tone", toneHex[tone]);
    const ripple = addRipple(tone, from?.x ?? innerWidth / 2, (from?.y ?? innerHeight * 0.62) + scrollY);
    if (matchMedia(MOTION_OK).matches) gsap.to(ripple, { progress: 1, ...motion.liquid });
    else ripple.progress = 1;
  });

  const goTo = contextSafe((target: number, from?: { x: number; y: number }) => {
    const p = pos.current;
    const direction = Math.sign(target - p.value);
    p.target = target;
    pour(wrapIndex(target), from);
    if (!matchMedia(MOTION_OK).matches) {
      p.value = target;
      draw();
      return;
    }
    gsap.to(p, { value: target, ...motion.step, onUpdate: draw, overwrite: true });
    const pack = arc.current?.children[wrapIndex(target)]?.querySelector(".pack");
    if (pack && direction) {
      gsap.fromTo(
        pack,
        { rotation: direction * -2.5 },
        { rotation: 0, ...motion.settle, delay: motion.step.duration * 0.6, overwrite: true, transformOrigin: "50% 100%" },
      );
    }
  });

  const step = (by: number) => goTo(pos.current.target + by);
  const showProduct = (i: number, from?: { x: number; y: number }) =>
    goTo(pos.current.target + wrapSide(i - pos.current.target), from);

  // Autoplay: one step every four seconds, only while the hero is what people look at.
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  useEffect(() => {
    if (!playing) return;
    let visible = true;
    const observer = new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting), { threshold: 0.5 });
    if (root.current) observer.observe(root.current);
    const timer = window.setInterval(() => {
      if (visible && scrollY < 8 && !document.hidden && !document.querySelector("dialog[open]")) stepRef.current(1);
    }, AUTOPLAY * 1000);
    return () => {
      window.clearInterval(timer);
      observer.disconnect();
    };
  }, [playing]);

  // Arrow keys work as soon as the page opens, and whenever focus is in the carousel.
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
      if (arc.current?.contains(focus)) {
        arc.current?.children[wrapIndex(pos.current.target)]?.querySelector("a")?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    dragged.current = false;
    const p = pos.current;
    const startX = e.clientX;
    const origin = p.value;
    const stepPx = innerWidth * (innerWidth < 768 ? 0.46 : 0.22);
    let lastX = startX;
    let lastT = e.timeStamp;
    let speed = 0;

    const move = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      if (!dragged.current) {
        if (Math.abs(m.clientX - startX) < 7) return;
        dragged.current = true;
        setPlaying(false);
        gsap.killTweensOf(p);
      }
      speed = (m.clientX - lastX) / Math.max(1, m.timeStamp - lastT);
      lastX = m.clientX;
      lastT = m.timeStamp;
      p.value = origin - (m.clientX - startX) / stepPx;
      draw();
      pour(wrapIndex(Math.round(p.value)), { x: m.clientX, y: m.clientY });
    };
    const end = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (m.timeStamp - lastT > 80) speed = 0; // Held still before letting go: no throw.
      if (dragged.current) goTo(Math.round(p.value - gsap.utils.clamp(-0.6, 0.6, speed * 0.5)));
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  const onPackClick = (e: React.MouseEvent<HTMLAnchorElement>, i: number) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (dragged.current) return;
    setPlaying(false);
    if (i === shown.current) openPanel(products[i]!.slug, e.currentTarget);
    else showProduct(i, e.detail ? { x: e.clientX, y: e.clientY } : undefined);
  };

  const tone = products[active]!.liquid;

  return (
    <section
      ref={root}
      id="top"
      data-tone={tone}
      data-scene-tone={tone}
      data-active={active}
      className="hero scene relative overflow-clip"
      style={{ "--next": "var(--tone)" } as React.CSSProperties}
    >
      <div className="gutter relative z-20 flex flex-col gap-x-10 gap-y-3 pt-20 md:flex-row md:items-start md:justify-between md:pt-24">
        <h1 className="type-section shrink-0 max-md:text-[clamp(1.5rem,8.1vw,2.5rem)] md:max-lg:text-[4.4vw]">
          Powerful Cleaning,
          <br /> Lasting Freshness.
        </h1>
        <div className="md:max-w-[24rem] md:pt-1">
          <p className="max-w-[34ch]">Cleaning products for homes, retail shops and commercial use.</p>
          <div className="mt-4 flex gap-3">
            <a href="#range" className="btn btn-main">See the range</a>
            <a href="#contact" className="btn btn-second">Enquire</a>
          </div>
        </div>
      </div>

      {/* Names part around the active pack so they stay readable. The packs below carry
          the same names for screen readers. */}
      <div aria-hidden="true">
        {products.map((p, i) => {
          const words = p.name.split(" ");
          const last = words.pop()!;
          const first = words.join(" ");
          return (
            <p
              key={p.slug}
              data-on={i === active}
              style={{ "--fit": 7 / Math.max(7, first.length, last.length) } as React.CSSProperties}
              className="hero-name type-display text-[calc(15.5vw*var(--fit))] uppercase md:text-[calc(5.9vw*var(--fit))]"
            >
              <span className="md:justify-self-end">{first} </span>
              <span className="md:col-start-3 md:justify-self-start">{last}</span>
            </p>
          );
        })}
        {products.map((p, i) => (
          <p key={p.slug} data-on={i === active} className="hero-caption type-label">
            {p.variant}, {new Intl.ListFormat("en-GB").format(p.sizes)}
          </p>
        ))}
      </div>

      <ul
        ref={arc}
        aria-label="The MK SHINE range"
        className="arc absolute inset-x-0 bottom-(--floor)"
        onPointerDown={onPointerDown}
      >
        {products.map((p, i) => (
          <li key={p.slug} data-on={i === active} style={place(wrapSide(i)) as React.CSSProperties}>
            <a
              href={`/?product=${p.slug}`}
              data-product={p.slug}
              draggable={false}
              className="block"
              onClick={(e) => onPackClick(e, i)}
              onFocus={(e) => {
                if (!e.currentTarget.matches(":focus-visible") || i === shown.current) return;
                setPlaying(false);
                showProduct(i);
              }}
            >
              <PackStage product={p} eager={i === 0} gloss />
            </a>
          </li>
        ))}
      </ul>

      <FoamWipe
        onGone={() => {
          if (!matchMedia(MOTION_OK).matches) return;
          setCanPlay(true);
          setPlaying(true);
        }}
      />

      {canPlay && (
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="hero-pause absolute right-[max(0.75rem,env(safe-area-inset-right))] bottom-[max(0.5rem,calc(3.5svh-0.75rem))] z-20 grid size-12 place-items-center md:right-[min(4vw,4rem)]"
          aria-label={playing ? "Pause the carousel" : "Play the carousel"}
        >
          <svg viewBox="0 0 24 24" className="h-6" fill="currentColor" aria-hidden="true">
            {playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4v16l13-8z" />}
          </svg>
        </button>
      )}
    </section>
  );
}
