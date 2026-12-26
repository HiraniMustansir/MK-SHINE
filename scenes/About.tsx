import { PackStage } from "@/components/PackStage";
import { products } from "@/content/products";

const hall = (kind: string, sizes: number[]) => sizes.map((w) => `/scene/${kind}-${w}.webp ${w}w`).join(", ");

/** The hall stays in place while the words pass over it. Its near things grow faster (lib/about-motion.ts). */
export function About() {
  return (
    <section id="about" data-tone="aqua" data-scene-tone="aqua" className="about scene relative"
      style={{ "--prev": "var(--color-navy)", "--next": "var(--color-navy)" } as React.CSSProperties}
    >
      <div className="about-set" aria-hidden="true">
        <div className="about-view">
          <picture data-near="0.16">
            <source media="(max-aspect-ratio: 1/1)" srcSet={hall("hall-tall", [900])} width={900} height={1350} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/scene/hall-1920.webp" srcSet={hall("hall", [1100, 1920])} sizes="116vw" width={1920} height={1080} alt="" loading="lazy" decoding="async" />
          </picture>
          <div className="about-shade" />
          <div data-near="0.34" className="about-packs">
            {[1, 0].map((i) => (
              <div key={i} className="on-floor">
                <PackStage product={products[i]!} decorative />
                <PackStage product={products[i]!} decorative shadow={false} className="mirrored" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="about-words gutter">
        <h2 className="type-display">Everyday cleaning, made for every kind of customer.</h2>
        <p>
          MK SHINE offers cleaning products for retail, household and commercial use. The range covers floor care,
          dishwashing, toilet cleaning and liquid hand soap, with a choice of fragrances.
        </p>
        <p>
          Manufactured and marketed from Vasai (West), Maharashtra, MK SHINE is built to supply retailers, distributors
          and institutional buyers with simple, dependable cleaning products.
        </p>
      </div>
    </section>
  );
}
