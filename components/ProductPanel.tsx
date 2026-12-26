"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PackStage } from "@/components/PackStage";
import { findProduct, products, type Product, type Size } from "@/content/products";
import { closePanel, restoreFocus, swapPanel } from "@/lib/panel";
import { enquiryHref } from "@/lib/whatsapp";

export function ProductPanel() {
  const product = findProduct(useSearchParams().get("product"));
  // Fixed at first render: afterwards only showModal() and close() may touch `open`,
  // because removing the attribute alone leaves the page behind inert.
  const [openInHtml] = useState(product !== undefined);
  const ref = useRef<HTMLDialogElement>(null);
  const lastSlug = useRef<string | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (product) {
      lastSlug.current = product.slug;
      if (!dialog.matches(":modal")) {
        // A shared link arrives with the dialog already open in the HTML; make it modal.
        dialog.removeAttribute("open");
        dialog.showModal();
      }
      dialog.scrollTop = 0;
    } else if (lastSlug.current) {
      if (dialog.open) dialog.close();
      restoreFocus(lastSlug.current);
      lastSlug.current = null;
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
      data-tone={product?.liquid}
      className="site-dialog surface z-50"
      onCancel={(e) => {
        e.preventDefault();
        closePanel();
      }}
      onClose={() => {
        // Some browsers force-close on a second Escape without a cancel event.
        if (product && !ref.current?.open) closePanel();
      }}
    >
      {product && <PanelBody key={product.slug} product={product} />}
    </dialog>
  );
}

function PanelBody({ product }: { product: Product }) {
  const [size, setSize] = useState<Size>(product.packs[0].size);
  const shown = product.packs.find((p) => p.size === size) ?? product.packs[0];
  const index = products.indexOf(product);
  const previous = products[(index + products.length - 1) % products.length]!;
  const next = products[(index + 1) % products.length]!;

  return (
    <div className="gutter mx-auto flex min-h-full max-w-[1600px] flex-col pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <div className="flex items-center justify-between gap-4">
        <p className="type-label">{product.category}</p>
        <button type="button" onClick={closePanel} className="text-link px-2">
          Close
        </button>
        <noscript>
          <a href="/" className="text-link">Back to the whole range</a>
        </noscript>
      </div>

      <div className="grid flex-1 items-center gap-x-[5vw] gap-y-8 py-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="relative grid justify-items-center [--pack-h:38svh] lg:[--pack-h:70svh]">
          <span aria-hidden="true" className="numeral absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[min(38svh,56vw)] opacity-60 lg:text-[min(46svh,24vw)]">
            {product.no}
          </span>
          <PackStage product={product} size={size} eager className="relative" />
          <p className="type-label mt-5" aria-live="polite">
            {shown.size} pack shown
          </p>
        </div>

        <div className="max-w-[44rem]">
          <h2 id="panel-title" className="type-display text-[clamp(2.75rem,6vw,5.75rem)] uppercase">
            {product.name}
          </h2>
          <p className="mt-3 text-[1.375rem] leading-tight font-[650]">{product.variant}</p>
          <p className="mt-5 max-w-[62ch]">{product.description}</p>

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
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
                  onClick={() => setSize(s)}
                  className="min-h-[52px] min-w-20 rounded-[14px] px-5 font-[650] shadow-[inset_0_0_0_2px_var(--on-tone)] aria-pressed:bg-on-tone aria-pressed:text-tone"
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Stays in reach while the details scroll on a phone. */}
          <div className="sticky bottom-0 z-10 mt-2 bg-tone py-4 lg:static">
            <a href={enquiryHref(product)} className="btn btn-main w-full sm:w-auto" target="_blank" rel="noopener">
              Enquire about this product
            </a>
          </div>
        </div>
      </div>

      <nav aria-label="More products" className="flex justify-between gap-6">
        <button type="button" className="text-link text-left" onClick={() => swapPanel(previous.slug)}>
          <span className="sr-only">{`${previous.name}, ${previous.variant}: `}</span>Previous
        </button>
        <button type="button" className="text-link text-right" onClick={() => swapPanel(next.slug)}>
          <span className="sr-only">{`${next.name}, ${next.variant}: `}</span>Next
        </button>
      </nav>
    </div>
  );
}
