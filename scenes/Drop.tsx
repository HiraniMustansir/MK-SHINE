import { Logo } from "@/components/Logo";
import { PackStage } from "@/components/PackStage";
import { products } from "@/content/products";
import { instagramHref, site, telHref } from "@/content/site";
import { enquiryHref } from "@/lib/whatsapp";

/** Resting places in the bucket. Units are % of bucket width; back row first. */
const resting = [
  { product: 4, left: 50, bottom: 60, turn: 5, height: 60 },
  { product: 2, left: 24, bottom: 52, turn: -17, height: 54 },
  { product: 5, left: 77, bottom: 53, turn: 16, height: 54 },
  { product: 1, left: 37, bottom: 40, turn: -7, height: 54 },
  { product: 3, left: 65, bottom: 39, turn: 9, height: 54 },
  { product: 0, left: 51, bottom: 27, turn: -2, height: 54 },
];

/** Foam on the rim: [x, y, radius] in the bucket's own drawing units. */
const rimFoam = [
  [52, 92, 30], [92, 112, 36], [140, 122, 32], [186, 134, 38], [240, 134, 34], [294, 142, 40],
  [350, 134, 35], [402, 134, 38], [452, 120, 34], [500, 114, 36], [546, 92, 30],
  [116, 152, 24], [204, 170, 22], [392, 172, 26], [474, 156, 25], [500, 188, 17], [92, 176, 15],
] as const;

export function Drop() {
  return (
    <section id="drop" data-tone="navy">
      {/* With motion this is a tall track and the stage inside it stays put (lib/drop-stage.ts). */}
      <div
        data-scene-tone="navy"
        className="drop-track scene"
        style={{ "--prev": "var(--color-foam)" } as React.CSSProperties}
      >
        <div className="drop-stage relative flex min-h-[min(100svh,1000px)] items-end justify-center overflow-clip pt-28 pb-10 md:pb-14">
        <div data-bucket className="relative w-[min(80vw,38rem,58svh)] origin-bottom [container-type:inline-size]" aria-hidden="true">
          <div className="pt-[42cqw]" />
          <div className="relative">
            <svg viewBox="0 0 600 460" className="block w-full overflow-visible">
              <ellipse cx="300" cy="80" rx="272" ry="50" fill="#fff" />
              <ellipse cx="300" cy="82" rx="250" ry="40" fill="#06122f" />
            </svg>
            {resting.map((r) => (
              <div
                key={r.product}
                className="absolute"
                style={
                  {
                    left: `${r.left}%`,
                    bottom: `${r.bottom}cqw`,
                    transform: "translateX(-50%)",
                    "--pack-h": `${r.height}cqw`,
                  } as React.CSSProperties
                }
              >
                <div data-drop-pack>
                  <div style={{ transform: `rotate(${r.turn}deg)` }}>
                    <PackStage product={products[r.product]!} decorative shadow={false} />
                  </div>
                </div>
              </div>
            ))}
            <svg viewBox="0 0 600 460" className="absolute inset-0 block w-full overflow-visible">
              <path d="M28 80A272 50 0 0 0 572 80L512 414Q300 474 88 414Z" fill="#fff" />
              <path d="M49 200Q300 262 551 200L539 262Q300 324 61 262Z" fill="#0a1e4a" />
              <path d="M512 80Q500 90 470 100L432 437Q474 428 512 414L572 80Z" fill="#0a1e4a" opacity="0.1" />
              <path d="M44 128C70 420 530 420 556 128" fill="none" stroke="#c8442b" strokeWidth="13" strokeLinecap="round" />
              <path d="M226 341Q300 352 374 341" fill="none" stroke="#c8442b" strokeWidth="34" strokeLinecap="round" />
              <circle cx="44" cy="126" r="15" fill="#c8442b" />
              <circle cx="556" cy="126" r="15" fill="#c8442b" />
              <g data-rim fill="#eef7fb" stroke="#0a1e4a" strokeOpacity="0.14" strokeWidth="2">
                {rimFoam.map(([x, y, r]) => (
                  <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
                ))}
              </g>
            </svg>
          </div>
        </div>

        {/* Suds the bucket stands in; the contact section is the same foam. */}
        <div className="drop-foam" aria-hidden="true">
          <svg className="block h-20 w-full">
          <defs>
            <pattern id="suds" width="420" height="80" patternUnits="userSpaceOnUse">
              <g fill="#eef7fb">
                <rect y="62" width="420" height="18" />
                {[[0, 62, 30], [44, 70, 26], [84, 58, 34], [132, 68, 27], [170, 60, 22], [212, 64, 36], [262, 70, 24], [300, 58, 28], [344, 68, 32], [388, 66, 24], [420, 62, 30]].map(
                  ([x, y, r]) => (
                    <circle key={x} cx={x} cy={y} r={r} />
                  ),
                )}
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="80" fill="url(#suds)" />
          </svg>
        </div>
        </div>
      </div>

      <div id="contact" data-tone="foam" className="drop-contact surface gutter relative scroll-mt-0 pt-24 pb-24 md:pt-28 md:pb-32">
        <div className="grid gap-x-[6vw] gap-y-6 lg:grid-cols-2 lg:items-end">
          <h2 className="type-section">Business enquiries</h2>
          <p className="max-w-[46ch]">
            Looking for a reliable cleaning-products supplier? Contact MK SHINE for product enquiries and business
            orders.
          </p>
        </div>
        <div className="mt-10 grid gap-3 md:mt-12 md:flex md:flex-wrap">
          <a href={telHref} className="btn btn-main md:px-9">Call {site.phoneDisplay}</a>
          {site.whatsappEnabled && (
            <a href={enquiryHref()} target="_blank" rel="noopener" className="btn btn-second md:px-9">
              Message on WhatsApp
            </a>
          )}
          <a href={instagramHref} target="_blank" rel="noopener" className="btn btn-second md:px-9">
            Instagram @{site.instagram}
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer data-tone="navy" className="surface gutter pt-16 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:pt-20">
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
