import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Demo mode (NEXT_PUBLIC_DEMO=1: sample data, no login) builds into its own
  // folder so it can run next to the real app without mixing up the two.
  distDir: process.env.NEXT_PUBLIC_DEMO === "1" ? ".next-demo" : ".next",
};

export default nextConfig;
