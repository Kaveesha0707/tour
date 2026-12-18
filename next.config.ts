import type { NextConfig } from "next";

// WordPress backend (today: ceylonexploreguide.com, at launch: cms.ceylonexploreguide.com).
// Set WP_API_URL in .env.local.
const wpUrl = new URL(process.env.WP_API_URL ?? "https://ceylonexploreguide.com");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Keep the live site's URL style: /product/udawalawe-safari/
  trailingSlash: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: wpUrl.hostname, pathname: "/wp-content/uploads/**" },
    ],
    qualities: [75],
  },
  // Staging must not be indexed until launch.
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
