import type { Metadata } from "next";
import { EnquireBar } from "@/components/EnquireBar";
import { Header } from "@/components/Header";
import { LiquidCanvas } from "@/components/LiquidCanvas";
import { ProductPanel } from "@/components/ProductPanel";
import { SceneMotion } from "@/components/SceneMotion";
import { SmoothScroll } from "@/components/SmoothScroll";
import { instagramHref, site, siteUrl } from "@/content/site";
import { findProduct } from "@/content/products";
import { About } from "@/scenes/About";
import { Audience } from "@/scenes/Audience";
import { Drop, Footer } from "@/scenes/Drop";
import { Floods } from "@/scenes/Floods";
import { Hero } from "@/scenes/Hero";
import { Range } from "@/scenes/Range";

export async function generateMetadata({ searchParams }: PageProps<"/">): Promise<Metadata> {
  const product = findProduct((await searchParams).product);
  const title = product
    ? `${product.name}, ${product.variant} | MK SHINE`
    : "MK SHINE | Floor, dish, toilet and hand cleaning products, Vasai";
  const description = product
    ? product.description
    : "Floor cleaners, dish wash gel, toilet cleaner and liquid hand soap from MK SHINE, Vasai (West). See all six products and contact us for business orders.";
  const image = {
    url: `/share/${product?.slug ?? "mk-shine"}.jpg`,
    width: 1200,
    height: 630,
    alt: product ? `MK SHINE ${product.name}, ${product.variant}` : "The six MK SHINE cleaning products",
  };
  return {
    title,
    description,
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: site.name,
      locale: "en_IN",
      url: product ? `/?product=${product.slug}` : "/",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** Only what the owner has confirmed; no prices, reviews or opening hours. */
const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: siteUrl,
  logo: `${siteUrl}/logo.webp`,
  telephone: site.phone,
  address: { "@type": "PostalAddress", addressLocality: "Vasai (West)", addressRegion: "Maharashtra", addressCountry: "IN" },
  sameAs: [instagramHref],
};

export default async function Page({ searchParams }: PageProps<"/">) {
  await searchParams; // Rendered per request, so a shared product link is complete HTML.
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }}
      />
      <a href="#main" className="btn fixed top-2 left-2 z-50 -translate-y-24 bg-navy text-white focus:translate-y-0">
        Skip to content
      </a>
      <LiquidCanvas />
      <SmoothScroll />
      <SceneMotion />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Floods />
        <Range />
        <About />
        <Audience />
        <Drop />
      </main>
      <Footer />
      <EnquireBar />
      <ProductPanel />
    </>
  );
}
