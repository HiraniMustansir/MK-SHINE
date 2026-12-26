"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PackStage } from "@/components/PackStage";
import { findProduct, products, type Product, type Size } from "@/content/products";
import { floats } from "@/lib/floats";
import { toneHex } from "@/lib/liquid";
import { MOTION_OK } from "@/lib/motion";
import { closePanel, panelOpener, restoreFocus, swapPanel } from "@/lib/panel";
import { enquiryHref } from "@/lib/whatsapp";

export function ProductPanel() {
  const product = findProduct(useSearchParams().get("product"));
  // The product stays on screen until its closing motion is over.
  const [shown, setShown] = useState(product);
  if (product && product !== shown) setShown(product);
  // Fixed at first render: afterwards only showModal() and close() may touch `open`,
  // because removing the attribute alone leaves the page behind inert.
  const [openInHtml] = useState(product !== undefined);
  const ref = useRef<HTMLDialogElement>(null);
  const last = useRef<Product | null>(null);
  const motion = useRef<typeof import("@/lib/panel-motion") | null>(null);

  useEffect(() => {
    void import("@/lib/panel-motion").then((m) => (motion.current = m));
    const dialog = ref.current;
    return () => {
      if (dialog) motion.current?.resetMotion(dialog);
    };
  }, []);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const move = matchMedia(MOTION_OK).matches ? motion.current : null;
    const before = last.current;
    if (product) {
      last.current = product;
      motion.current?.resetMotion(dialog); // Also calls off a closing that was under way.
      if (!dialog.matches(":modal")) {
        // A shared link arrives with the dialog already open in the HTML; make it modal.
        const arrived = dialog.open;
        dialog.removeAttribute("open");
        dialog.showModal();
        dialog.scrollTop = 0;
        if (!arrived) move?.openMotion(dialog, move.sourceImage(panelOpener()));
      } else if (before && before !== product) {
        dialog.scrollTop = 0;
        const steps = products.indexOf(product) - products.indexOf(before);
        const forward = steps === 1 || steps === 1 - products.length;
        move?.swapMotion(dialog, forward ? 1 : -1, toneHex[before.liquid]);
      }
    } else if (before) {
      const done = () => {
        last.current = null;
        if (dialog.open) dialog.close();
        setShown(undefined);
        motion.current?.resetMotion(dialog);
        restoreFocus(before.slug);
      };
      if (move && dialog.matches(":modal")) move.closeMotion(dialog, done);
      else done();
    }
  }, [product]);

  return (
    <dialog
      ref={ref}
      // Server-rendered open, so a shared link also works without JavaScript.
      open={openInHtml || undefined}
      suppressHydrationWarning
      data-lenis-prevent
      aria-labelledby="panel-title"
      data-tone={shown?.liquid}
      className="site-dialog z-50 text-on-tone"
      onCancel={(e) => {
        e.preventDefault();
        closePanel();
      }}
      onClose={() => {
        // Some browsers force-close on a second Escape without a cancel event.
        if (product && !ref.current?.open) closePanel();
      }}
    >
      {shown && (
        <PanelBody
          product={shown}
          onNewPhoto={() => {
            if (ref.current && matchMedia(MOTION_OK).matches) motion.current?.sizeMotion(ref.current);
          }}
        />
      )}
    </dialog>
  );
}

function PanelBody({ product, onNewPhoto }: { product: Product; onNewPhoto: () => void }) {
  // Not remounted between products, so Previous and Next keep the keyboard focus.
  const [picked, setPicked] = useState<{ slug: string; size: Size } | null>(null);
  const size = picked?.slug === product.slug ? picked.size : product.packs[0].size;
  const shown = product.packs.find((p) => p.size === size) ?? product.packs[0];
  const photo = useRef({ slug: product.slug, src: shown.src });
  useLayoutEffect(() => {
    const before = photo.current;
    photo.current = { slug: product.slug, src: shown.src };
    if (before.slug === product.slug && before.src !== shown.src) onNewPhoto();
  });
  const index = products.indexOf(product);
  const previous = products[(index + products.length - 1) % products.length]!;
  const next = products[(index + 1) % products.length]!;

  return (
    <div className="gutter mx-auto flex min-h-full max-w-[1600px] flex-col pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div data-panel="fill" aria-hidden="true" className="panel-fill" />
      <div data-panel="bar" className="flex items-center justify-between gap-4">
        <p className="type-label">{product.category}</p>
        <button type="button" onClick={closePanel} className="btn btn-dark min-h-11">
          Close
        </button>
        <noscript>
          <a href="/" className="text-link">Back to the whole range</a>
        </noscript>
      </div>

      <div className="grid flex-1 items-center gap-x-[5vw] gap-y-8 py-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="relative mx-auto grid w-full max-w-[calc(var(--pack-h)*1.25)] justify-items-center [--pack-h:max(15rem,38svh)] lg:[--pack-h:min(68svh,46vw)]">
          <span data-panel="around" aria-hidden="true">
            {["a1", "a2", "a3", "a4"].map((name, n) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={name} src={floats[product.liquid].near[n % 3]} alt="" className={`float drift ${name}`} />
            ))}
          </span>
          <div data-panel="pack" className="relative">
            <PackStage product={product} size={size} eager shadow={false} />
          </div>
          <p data-panel="note" className="type-label mt-5" aria-live="polite">
            {shown.size} pack shown
          </p>
        </div>

        <div data-panel="copy" className="max-w-[44rem]">
          <h2 id="panel-title" className="type-display text-[clamp(3rem,6vw,6rem)]">
            {product.name}
          </h2>
          <p className="mt-3 text-[1.25rem] leading-tight font-[600]">{product.variant}</p>
          <p className="mt-4 max-w-[62ch] text-soft">{product.description}</p>

          <div className="glass mt-6 grid gap-6 rounded-[28px] p-6 sm:grid-cols-2">
            <div>
              <h3 className="type-label">Key features</h3>
              <ul className="mt-2 list-disc pl-5">
                {product.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="type-label">Suitable for</h3>
              <p className="mt-2">{product.suitableFor}</p>
            </div>
          </div>

          <fieldset className="mt-6">
            <legend className="type-label">Pack sizes</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={s === size}
                  onClick={() => setPicked({ slug: product.slug, size: s })}
                  className="pill glass min-w-20"
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Stays in reach while the details scroll on a phone. */}
          <div className="sticky bottom-0 z-10 mt-2 py-4 lg:static">
            <a href={enquiryHref(product)} className="btn btn-accent w-full sm:w-auto" target="_blank" rel="noopener">
              Enquire about this product
            </a>
          </div>
        </div>
      </div>

      <nav data-panel="nav" aria-label="More products" className="flex justify-between gap-6">
        <button type="button" className="btn btn-dark min-h-11" onClick={() => swapPanel(previous.slug)}>
          <span className="sr-only">{`${previous.name}, ${previous.variant}: `}</span>Previous
        </button>
        <button type="button" className="btn btn-dark min-h-11" onClick={() => swapPanel(next.slug)}>
          <span className="sr-only">{`${next.name}, ${next.variant}: `}</span>Next
        </button>
      </nav>
    </div>
  );
}
