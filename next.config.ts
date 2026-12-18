import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  redirects: async () => [{ source: "/admin", destination: "/dashboard", permanent: false }],
};

export default nextConfig;
