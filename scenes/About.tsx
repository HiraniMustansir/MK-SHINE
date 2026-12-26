export function About() {
  return (
    <section id="about" data-tone="navy" data-scene-tone="navy" className="scene gutter pt-[24svh] pb-[30svh]"
      style={{ "--prev": "var(--color-foam)", "--next": "var(--color-foam)" } as React.CSSProperties}
    >
      <h2 className="type-section max-w-[17ch]">Everyday cleaning, made for every kind of customer.</h2>
      <div className="mt-12 grid gap-10 text-[clamp(1.5rem,3.1vw,3rem)] leading-[1.25] font-[550] md:mt-20 md:ml-[16vw]">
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
