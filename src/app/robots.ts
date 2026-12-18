import type { MetadataRoute } from "next";

// Staging: keep every search engine out until launch (the pages also send noindex).
// At launch, allow crawling and add the sitemap.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
