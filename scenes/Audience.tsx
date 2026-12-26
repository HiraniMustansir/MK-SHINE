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
    <section id="audience" data-tone="navy" data-scene-tone="navy" className="scene pt-[16svh] pb-[34svh]"
      style={{ "--prev": "var(--color-liquid-aqua)", "--next": "var(--color-navy)" } as React.CSSProperties}
    >
      <h2 className="type-section gutter">Who our products are for</h2>
      <ul className="mt-10 md:mt-16">
        {customers.map((c, i) => (
          <li key={c} data-tone={products[i % products.length]!.liquid} className="wet-row gutter">{c}</li>
        ))}
      </ul>
    </section>
  );
}
