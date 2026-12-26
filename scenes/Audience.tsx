import { products } from "@/content/products";
import { floats } from "@/lib/floats";

const customers = [
  "Supermarkets and retail shops",
  "Wholesalers and distributors",
  "Hotels, restaurants and caterers",
  "Offices and commercial establishments",
  "Housing societies",
  "Housekeeping contractors",
  "Individual household customers",
];

export function Audience() {
  return (
    <section id="audience" data-tone="navy" data-scene-tone="navy" className="scene gutter pt-[20svh] pb-[24svh]"
      style={{ "--prev": "var(--color-liquid-aqua)", "--next": "var(--color-liquid-rose)" } as React.CSSProperties}
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <h2 className="type-section self-center pb-4 text-[clamp(2.5rem,4.2vw,4.25rem)] md:pr-6">Who our products are for</h2>
        <ul className="contents">
          {customers.map((c, i) => {
            const tone = products[i % products.length]!.liquid;
            return (
              <li key={c} data-tone={tone} className="wet-row glass flex min-h-24 items-center gap-4 rounded-[28px] p-6 md:min-h-56 md:items-end">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={floats[tone].near[i % 3]} alt="" loading="lazy" aria-hidden="true" />
                <span className="relative max-w-[16ch] text-[1.25rem] leading-[1.2] font-[600] tracking-[-0.01em] md:text-[1.5rem]">{c}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
