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
    <section id="audience" data-tone="navy" data-scene-tone="navy" className="audience scene gutter"
      style={{ "--prev": "var(--color-liquid-aqua)", "--next": "var(--color-navy)" } as React.CSSProperties}
    >
      <h2 className="type-section" data-rise>Who our products are for</h2>
      <ul>
        {customers.map((c) => (
          <li key={c} data-rise>{c}</li>
        ))}
      </ul>
    </section>
  );
}
