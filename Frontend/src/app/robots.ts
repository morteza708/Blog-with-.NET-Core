import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/mine", "/write", "/login", "/register", "/posts/*/edit"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
