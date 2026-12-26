import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The project sits inside a larger drive folder; pin the root to this one.
  turbopack: { root: import.meta.dirname },
};

export default nextConfig;
