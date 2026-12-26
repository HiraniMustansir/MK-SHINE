"use client";

import { openPanel } from "@/lib/panel";

type Props = { slug: string; className?: string; children: React.ReactNode; "aria-label"?: string };

/** A real link to `?product=…`; with JavaScript it opens the panel without leaving the page. */
export function ProductLink({ slug, children, ...rest }: Props) {
  return (
    <a
      {...rest}
      href={`/?product=${slug}`}
      data-product={slug}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openPanel(slug, e.currentTarget);
      }}
    >
      {children}
    </a>
  );
}
