import type { MetadataRoute } from "next";
import { projects } from "@/content/portfolio";
import { siteUrl } from "@/content/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  if (!base) return [];
  return ["/", "/resume", ...projects.map(({ slug }) => `/projects/${slug}`)].map((path) => ({ url: new URL(path, base).href }));
}
