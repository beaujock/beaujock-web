import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // The package pages were removed; send old links to the home page.
    return [
      { source: "/:lang(en|fr)/web-presence", destination: "/:lang", permanent: true },
      { source: "/:lang(en|fr)/web-presence/:path*", destination: "/:lang", permanent: true },
    ];
  },
};

export default nextConfig;
