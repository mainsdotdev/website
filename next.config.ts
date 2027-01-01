import type { NextConfig } from "next";

const staticExport = ["production", "preview"].includes(process.env.MAINS_CF_TARGET ?? "");

const nextConfig: NextConfig = {
  reactStrictMode: false,
  ...(staticExport && { output: "export" }),
  images: {
    unoptimized: staticExport,
    // Small wordmark art and hero cards should not jump from 384px to 640px.
    imageSizes: [16, 24, 32, 48, 64, 96, 128, 160, 192, 224, 256, 320, 384, 448, 512],
  },
};

export default nextConfig;
