import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/api";
import { postPath } from "@/lib/format";
import { absoluteUrl, siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: siteUrl(), lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/posts"), lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
  ];

  try {
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages && page <= 20) {
      const result = await getPosts(page, 50);
      totalPages = Math.max(result.totalPages, 1);
      for (const post of result.items) {
        entries.push({
          url: absoluteUrl(postPath(post)),
          lastModified: new Date(post.updatedAt ?? post.createdAt),
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
      page += 1;
    }
  } catch {
    // API down: still publish the static routes.
  }

  return entries;
}
