import type { Metadata, Viewport } from "next";
import { Lobster_Two, Sofia_Sans } from "next/font/google";
import { siteUrl } from "@/content/site";
import "lenis/dist/lenis.css";
import "./globals.css";

/** Headings and text. */
const text = Sofia_Sans({ subsets: ["latin"], variable: "--font-text" });
/** Only the tinted words of the first scene. */
const script = Lobster_Two({ subsets: ["latin"], weight: "700", style: "italic", variable: "--font-script-face" });

export const metadata: Metadata = { metadataBase: new URL(siteUrl) };

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#04101f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${text.variable} ${script.variable}`}>
      <body>{children}</body>
    </html>
  );
}
