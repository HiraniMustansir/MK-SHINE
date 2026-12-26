import { products } from "@/content/products";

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
    <section id="audience" data-tone="foam" data-scene-tone="foam" className="scene pt-[26svh] pb-[30svh]"
      style={{ "--prev": "var(--color-navy)", "--next": "var(--color-navy)" } as React.CSSProperties}
    >
      <h2 className="gutter text-[1.375rem] font-[650]">Who our products are for</h2>
      <ul className="mt-6 border-t-2 border-navy">
        {customers.map((c, i) => (
          <li
            key={c}
            data-tone={products[i % products.length]!.liquid}
            className="wet-row gutter flex items-center justify-between gap-6 border-b-2 border-navy py-5 md:py-6"
          >
            <span className="type-section text-[clamp(1.625rem,4.4vw,4.25rem)]">{c}</span>
            <svg viewBox="0 0 24 32" className="h-8 shrink-0 md:h-12" aria-hidden="true">
              <path
                d="M12 2C12 2 2.5 13.5 2.5 20.5a9.5 9.5 0 0 0 19 0C21.5 13.5 12 2 12 2Z"
                fill="var(--tone)"
                stroke="var(--color-navy)"
                strokeWidth="1.5"
              />
            </svg>
          </li>
        ))}
      </ul>
    </section>
  );
}
