import { Logo } from "@/components/Logo";
import { PackStage } from "@/components/PackStage";
import { products } from "@/content/products";
import { instagramHref, site, telHref } from "@/content/site";
import { enquiryHref } from "@/lib/whatsapp";

/** How the packs stand together. Units are % of the group's width; back row first. */
const group = [
  { product: 4, left: 50, height: 60 },
  { product: 2, left: 25, height: 49 },
  { product: 5, left: 75, height: 49 },
  { product: 1, left: 12, height: 43 },
  { product: 3, left: 88, height: 43 },
  { product: 0, left: 50, height: 41 },
];

/**
 * The last scene: a steamed-up window at night with the whole range behind it. Moving over
 * it wipes it clear (lib/steam.ts, which draws the packs where they stand here).
 */
export function Contact() {
  return (
    <section id="contact" data-tone="navy" data-scene-tone="navy" className="contact scene"
      style={{ "--prev": "var(--color-navy)", "--next": "var(--color-navy)" } as React.CSSProperties}
    >
      <canvas className="steam" aria-hidden="true" />
      <div className="contact-words">
        <h2 className="type-section">Business enquiries</h2>
        <p className="mt-5 max-w-[40ch] md:text-[1.1875rem]">
          Looking for a reliable cleaning-products supplier? Contact MK SHINE for product enquiries and business orders.
        </p>
        <a href={telHref} className="phone" aria-label={`Call ${site.phoneDisplay}`}>
          {site.phoneDisplay}
        </a>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          {site.whatsappEnabled && (
            <a href={enquiryHref()} target="_blank" rel="noopener" className="btn btn-main">Message on WhatsApp</a>
          )}
          <a href={instagramHref} target="_blank" rel="noopener" className="text-link">Instagram @{site.instagram}</a>
        </div>
      </div>

      <div className="line-up" aria-hidden="true">
        {group.map((g) => (
          <div key={g.product} style={{ left: `${g.left}%`, "--pack-h": `${g.height}cqw` } as React.CSSProperties}>
            <PackStage product={products[g.product]!} decorative />
          </div>
        ))}
      </div>

      <footer className="sill">
        <Logo small className="h-16 w-auto" />
        <p>{site.area}</p>
        <a href={site.catalogue} className="text-link" download>Download catalogue (PDF)</a>
        <p className="md:ml-auto">© 2026 {site.name}</p>
      </footer>
    </section>
  );
}
