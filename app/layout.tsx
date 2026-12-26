import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { siteUrl } from "@/content/site";
import "lenis/dist/lenis.css";
import "./globals.css";

/** One family in two widths: the normal one for reading, the narrow one for headings. */
const text = Sofia_Sans({ subsets: ["latin"], variable: "--font-text" });
const poster = Sofia_Sans_Extra_Condensed({ subsets: ["latin"], variable: "--font-poster-face" });

export const metadata: Metadata = { metadataBase: new URL(siteUrl) };

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#04101f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${text.variable} ${poster.variable}`}>
      <body>{children}</body>
    </html>
  );
}
