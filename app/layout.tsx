import type { Metadata, Viewport } from "next";
import { Galada, Inter } from "next/font/google";
import { siteUrl } from "@/content/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
/** Headings only. */
const galada = Galada({ subsets: ["latin"], weight: "400", variable: "--font-galada" });

export const metadata: Metadata = { metadataBase: new URL(siteUrl) };

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#04101f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${inter.variable} ${galada.variable}`}>
      <body>{children}</body>
    </html>
  );
}
