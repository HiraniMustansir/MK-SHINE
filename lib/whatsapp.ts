import { site, telHref } from "@/content/site";
import type { Product } from "@/content/products";

/** Pre-filled WhatsApp link. Falls back to a phone call when WhatsApp is switched off. */
export function enquiryHref(product?: Product): string {
  if (!site.whatsappEnabled) return telHref;
  const subject = product ? `${product.name}, ${product.variant}` : "your cleaning products";
  const text = `Hi MK SHINE, I would like to know more about ${subject}.`;
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}
