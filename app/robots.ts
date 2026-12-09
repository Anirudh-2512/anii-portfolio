import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site-url";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return { rules: { userAgent: "*", allow: "/" }, sitemap: base ? new URL("/sitemap.xml", base).href : undefined };
}
