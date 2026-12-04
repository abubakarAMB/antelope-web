import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export: the landing page is fully static and is served as
  // Cloudflare Workers static assets (see wrangler.jsonc).
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
