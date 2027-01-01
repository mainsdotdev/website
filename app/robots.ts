import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: process.env.MAINS_CF_TARGET === "production"
      ? ["https://mains.dev/sitemap.xml", "https://mains.dev/p/sitemap.xml"]
      : "https://mains.dev/sitemap.xml",
  };
}
