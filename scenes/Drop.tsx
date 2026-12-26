import { Bubbles } from "@/components/Bubbles";
import { Logo } from "@/components/Logo";
import { PackStage } from "@/components/PackStage";
import { products } from "@/content/products";
import { instagramHref, site, telHref } from "@/content/site";
import { enquiryHref } from "@/lib/whatsapp";

/** How the packs stand together. Units are % of the group's width; back row first. */
const group = [
  { product: 4, left: 50, height: 47, turn: 0 },
  { product: 2, left: 24, height: 38, turn: -3 },
  { product: 5, left: 76, height: 38, turn: 3 },
  { product: 1, left: 11, height: 34, turn: -5 },
  { product: 3, left: 89, height: 34, turn: 5 },
  { product: 0, left: 50, height: 32, turn: 0 },
];

export function Drop() {
  return (
    <section
      id="drop"
      data-tone="rose"
      data-scene-tone="rose"
      className="scene relative overflow-clip"
      style={{ "--prev": "var(--color-navy)", "--next": "var(--color-navy)" } as React.CSSProperties}
    >
      <Bubbles />
      <div id="contact" className="gutter relative flex flex-col items-center pt-28 text-center md:pt-36">
        <h2 className="type-section text-[clamp(3.25rem,9vw,9rem)]">Business enquiries</h2>
        <p className="mt-6 max-w-[46ch] text-soft md:text-[1.125rem]">
          Looking for a reliable cleaning-products supplier? Contact MK SHINE for product enquiries and business orders.
        </p>
        <div className="mt-8 flex w-full flex-col items-stretch gap-3 md:w-auto md:flex-row md:items-center">
          <a href={telHref} className="btn btn-accent">Call {site.phoneDisplay}</a>
          {site.whatsappEnabled && (
            <a href={enquiryHref()} target="_blank" rel="noopener" className="btn btn-second">
              Message on WhatsApp
            </a>
          )}
          <a href={instagramHref} target="_blank" rel="noopener" className="btn btn-second">
            Instagram @{site.instagram}
          </a>
        </div>

        <div className="line-up" aria-hidden="true">
          {group.map((g) => (
            <div
              key={g.product}
              className="absolute bottom-0"
              style={{ left: `${g.left}%`, transform: "translateX(-50%)", "--pack-h": `${g.height}cqw` } as React.CSSProperties}
            >
              <div data-drop-pack>
                <div style={{ transform: `rotate(${g.turn}deg)` }}>
                  <PackStage product={products[g.product]!} decorative />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer data-tone="navy" data-scene-tone="navy" className="scene gutter pt-24 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:pt-32"
      style={{ "--prev": "var(--color-liquid-rose)", "--next": "var(--color-navy)" } as React.CSSProperties}
    >
      <Logo className="h-auto w-[clamp(12rem,24vw,21rem)]" />
      <div className="mt-10 flex flex-col gap-x-10 gap-y-2 md:mt-14 md:flex-row md:flex-wrap md:items-center">
        <p className="md:mr-auto">{site.area}</p>
        <a href={telHref} className="text-link self-start">Call {site.phoneDisplay}</a>
        {site.whatsappEnabled && (
          <a href={enquiryHref()} target="_blank" rel="noopener" className="text-link self-start">WhatsApp</a>
        )}
        <a href={instagramHref} target="_blank" rel="noopener" className="text-link self-start">Instagram</a>
        <a href={site.catalogue} className="text-link self-start" download>Download catalogue (PDF)</a>
      </div>
      <p className="mt-8 text-[0.9375rem]">© 2026 {site.name}</p>
    </footer>
  );
}
