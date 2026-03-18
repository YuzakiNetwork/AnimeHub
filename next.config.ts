import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        // Jikan API / MyAnimeList CDN (cdn.myanimelist.net)
        protocol: "https",
        hostname: "cdn.myanimelist.net",
        pathname: "/**",
      },
      {
        // Jikan API image mirror
        protocol: "https",
        hostname: "*.jikan.moe",
        pathname: "/**",
      },
      {
        // Allow any https source for user-supplied news image_url
        protocol: "https",
        hostname: "**",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
