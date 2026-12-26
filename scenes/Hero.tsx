import { PackStage } from "@/components/PackStage";
import { ProductLink } from "@/components/ProductLink";
import { products } from "@/content/products";
import { site } from "@/content/site";

/** Places on the arc, left to right, as signed distance from the active pack. */
const places = [0, 1, 2, 3, -2, -1];

export function Hero() {
  const active = products[0]!;
  const words = active.name.split(" ");
  const lastWord = words.pop();

  return (
    <section
      id="top"
      data-tone={active.liquid}
      data-scene-tone={active.liquid}
      className="hero surface relative overflow-clip"
    >
      <div className="gutter relative z-20 flex flex-col gap-x-10 gap-y-3 pt-20 md:pt-24 md:flex-row md:items-start md:justify-between">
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

      {/* The name parts around the active pack so it stays readable. */}
      <p
        className="hero-name type-display text-[15.5vw] md:text-[5.9vw] pointer-events-none absolute inset-x-0 grid justify-items-center uppercase"
      >
        <span className="md:justify-self-end">{words.join(" ")} </span>
        <span className="md:col-start-3 md:justify-self-start">{lastWord}</span>
      </p>

      <ul aria-label="The MK SHINE range" className="arc absolute inset-x-0 bottom-(--floor)">
        {products.map((p, i) => {
          const at = places[i]!;
          return (
            <li
              key={p.slug}
              style={
                {
                  "--side": at,
                  "--away": Math.abs(at),
                  "--turn": Math.max(-24, Math.min(24, at * -14)),
                  zIndex: 10 - Math.abs(at),
                } as React.CSSProperties
              }
            >
              <ProductLink slug={p.slug} className="block">
                <PackStage product={p} eager={i === 0} />
              </ProductLink>
            </li>
          );
        })}
      </ul>

      <p className="type-label absolute inset-x-0 bottom-[max(1.25rem,3.5svh)] z-20 text-center">
        {active.variant}, {active.sizes.join(" and ")}
      </p>
      <p className="sr-only">{site.name}, {site.area}</p>
    </section>
  );
}
