import { Floating } from "@/components/Floating";
import { bubble } from "@/lib/floats";

export function About() {
  return (
    <section id="about" data-tone="aqua" data-scene-tone="aqua" className="scene gutter relative overflow-clip pt-[24svh] pb-[28svh]"
      style={{ "--prev": "var(--color-navy)", "--next": "var(--color-navy)" } as React.CSSProperties}
    >
      <Floating
        items={[
          { src: bubble, className: "right-[6%] top-[22%] w-28 md:w-48" },
          { src: "/float/aqua-2.webp", className: "left-[3%] bottom-[30%] w-20 max-md:hidden md:w-36" },
          { src: bubble, className: "left-[12%] bottom-[14%] w-12 md:w-16" },
        ]}
      />
      <h2 className="type-section relative max-w-[15ch]">Everyday cleaning, made for every kind of customer.</h2>
      <div className="relative mt-12 grid gap-9 text-[clamp(1.375rem,2.5vw,2.375rem)] leading-[1.35] font-[500] tracking-[-0.015em] md:mt-20 md:ml-[22vw]">
        <p className="fill-text">
          MK SHINE offers cleaning products for retail, household and commercial use. The range covers floor care,
          dishwashing, toilet cleaning and liquid hand soap, with a choice of fragrances.
        </p>
        <p className="fill-text">
          Manufactured and marketed from Vasai (West), Maharashtra, MK SHINE is built to supply retailers, distributors
          and institutional buyers with simple, dependable cleaning products.
        </p>
      </div>
    </section>
  );
}
