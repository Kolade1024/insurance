import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  output: "standalone",
  poweredByHeader: false,
  // Pages are small and also kept on disk, so shared hosting needs little memory for them.
  cacheMaxMemorySize: 16 * 1024 * 1024,
  // Fixed at build time. Leaving it out, or misspelling it, keeps the site private.
  env: { SITE_MODE: process.env.SITE_MODE === "live" ? "live" : "preview" },
  experimental: {
    // Room for a 5 MB CV plus the rest of the form.
    serverActions: { bodySizeLimit: "6mb" },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
