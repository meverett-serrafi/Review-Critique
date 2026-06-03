import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Movie posters are served from Amazon's media CDN via OMDB.
    remotePatterns: [
      { protocol: "https", hostname: "m.media-amazon.com" },
      { protocol: "https", hostname: "ia.media-imdb.com" },
    ],
  },
};

export default nextConfig;
