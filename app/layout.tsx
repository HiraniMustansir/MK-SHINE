import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { siteUrl } from "@/content/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
  variable: "--font-archivo",
});

export const metadata: Metadata = { metadataBase: new URL(siteUrl) };

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#0a1e4a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={archivo.variable}>
      <body>{children}</body>
    </html>
  );
}
