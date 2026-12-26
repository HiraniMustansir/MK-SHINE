import { PackStage } from "@/components/PackStage";
import { products } from "@/content/products";
import { floats } from "@/lib/floats";

const soap = products.find((p) => p.liquid === "aqua")!;

/** The words beside a product afloat in its own colour, on the same liquid as every other scene. */
export function About() {
  return (
    <section id="about" data-tone="aqua" data-scene-tone="aqua" className="about scene gutter"
      style={{ "--prev": "var(--color-navy)", "--next": "var(--color-navy)" } as React.CSSProperties}
    >
      <h2 className="type-section" data-rise>Everyday cleaning, made for every kind of customer.</h2>
      <div className="about-afloat" aria-hidden="true">
        <div>
          {["a1", "a2", "a3", "a4"].map((place, n) => (
            <span key={place} data-near={[0.22, 0.34, 0.12, 0.42][n]} className={`float ${place}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={floats.aqua.near[n % 3]} alt="" loading="lazy" className="drift" style={{ animationDuration: `${8 + n * 1.7}s`, animationDelay: `${-n * 2.3}s` }} />
            </span>
          ))}
          <span data-near="0.1" data-turn="9" className="about-pack">
            <PackStage product={soap} decorative shadow={false} />
          </span>
        </div>
      </div>
      <div className="about-words">
        <p data-rise>
          MK SHINE offers cleaning products for retail, household and commercial use. The range covers floor care,
          dishwashing, toilet cleaning and liquid hand soap, with a choice of fragrances.
        </p>
        <p data-rise>
          Manufactured and marketed from Vasai (West), Maharashtra, MK SHINE is built to supply retailers, distributors
          and institutional buyers with simple, dependable cleaning products.
        </p>
      </div>
    </section>
  );
}
