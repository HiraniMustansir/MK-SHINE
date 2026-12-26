import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found | MK SHINE" };

export default function NotFound() {
  return (
    <main data-tone="navy" className="surface gutter grid min-h-svh content-center justify-items-start gap-8">
      <h1 className="type-section">This page does not exist.</h1>
      {/* A plain link: next/link would add its code to every first load. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="btn btn-main">
        See the range
      </a>
    </main>
  );
}
