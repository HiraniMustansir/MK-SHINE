import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";

/** One page. Product links are views of it and point their canonical URL here. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl, changeFrequency: "monthly", priority: 1 }];
}
