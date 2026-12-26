"use client";

/** The product panel lives in the URL, so links can be shared and Back closes it. */
let opener: HTMLElement | null = null;
let pushed = false;

export function openPanel(slug: string, from: HTMLElement) {
  opener = from;
  pushed = true;
  window.history.pushState(null, "", `?product=${slug}`);
}

/** What was clicked to open the panel. */
export const panelOpener = () => opener;

/** Moving through the range replaces the entry, so one Back still closes the panel. */
export function swapPanel(slug: string) {
  window.history.replaceState(null, "", `?product=${slug}`);
}

export function closePanel() {
  if (pushed) {
    pushed = false;
    window.history.back();
  } else {
    window.history.replaceState(null, "", window.location.pathname);
  }
}

/** Called once the panel has closed, however it was closed. */
export function restoreFocus(lastSlug: string) {
  const target =
    opener?.isConnected && opener.getClientRects().length > 0
      ? opener
      : document.querySelector<HTMLElement>(`#range [data-product="${lastSlug}"]`);
  opener = null;
  pushed = false;
  target?.focus();
}
