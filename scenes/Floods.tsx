import { DropRail } from "@/components/DropRail";
import { PackStage } from "@/components/PackStage";
import { ProductLink } from "@/components/ProductLink";
import { products } from "@/content/products";

const colour = (i: number) => (i < products.length ? `var(--color-liquid-${products[i]!.liquid})` : "var(--color-foam)");

export function Floods() {
  return (
    <section aria-label="Six products" className="relative">
      <DropRail />
      {products.map((p, i) => (
        <article
          key={p.slug}
          id={`flood-${p.slug}`}
          data-tone={p.liquid}
          data-scene-tone={p.liquid}
          data-late={i === 0 ? "" : undefined}
          style={{ "--prev": i === 0 ? "var(--hero-tone)" : colour(i - 1), "--next": colour(i + 1) } as React.CSSProperties}
          className="scene gutter relative grid min-h-svh content-start overflow-clip pt-32 pb-[26svh] md:min-h-[130svh] md:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] md:content-center md:items-center md:py-[18svh]"
        >
          <div className="relative grid h-[42svh] min-h-72 place-items-center pr-8 [--pack-h:max(17rem,40svh)] md:order-2 md:h-auto md:pr-16 md:[--pack-h:min(66svh,48vw)]">
            <span
              aria-hidden="true"
              className="numeral absolute top-1/2 left-[46%] -translate-x-1/2 -translate-y-1/2 text-[min(44svh,54vw)] md:left-[45%] md:text-[min(54svh,27vw)]"
            >
              {p.no}
            </span>
            <PackStage product={p} decorative className="relative" />
          </div>

          <div className="relative mt-8 max-md:pr-9 md:order-1 md:mt-0">
            <h2>
              <span className="type-display block text-[clamp(3rem,8.6vw,9rem)] uppercase">
                {p.name.split(" ").map((w) => (
                  <span key={w} className="block">{w} </span>
                ))}
              </span>
              <span className="mt-4 block text-[1.375rem] leading-tight font-[650]">{p.variant}</span>
            </h2>
            <p className="mt-3 max-w-[46ch]">{p.description}</p>
            <ul className="mt-4 grid max-w-[40rem] list-disc gap-x-10 pl-5 font-[600] sm:grid-cols-2">
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <ProductLink slug={p.slug} className="btn btn-main mt-6">
              View details<span className="sr-only">{`: ${p.name}, ${p.variant}`}</span>
            </ProductLink>
          </div>
        </article>
      ))}
    </section>
  );
}
