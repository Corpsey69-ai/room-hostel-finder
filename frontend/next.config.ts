import type { NextConfig } from "next";

const website = process.env.NEXT_PUBLIC_APP_URL ? new URL(process.env.NEXT_PUBLIC_APP_URL) : undefined;

const nextConfig: NextConfig = {
  ...(website && {
    allowedDevOrigins: [website.hostname],
    experimental: { serverActions: { allowedOrigins: [website.host] } },
  }),
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
