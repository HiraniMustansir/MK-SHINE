export const site = {
  name: "MK SHINE",
  tagline: "Powerful Cleaning, Lasting Freshness.",
  area: "Vasai (West), Maharashtra",
  phoneDisplay: "72760 97194",
  phone: "+917276097194",
  whatsapp: "917276097194",
  /** Set to false if the number turns out not to be on WhatsApp. */
  whatsappEnabled: true,
  /** Spelled this way in the catalogue; the owner still has to confirm it. */
  instagram: "mkshine.offical",
  catalogue: "/catalogue.pdf",
} as const;

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const telHref = `tel:${site.phone}`;
export const instagramHref = `https://www.instagram.com/${site.instagram}/`;
