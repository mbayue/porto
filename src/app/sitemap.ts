import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/cv`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/blog`, changeFrequency: "monthly", priority: 0.8 },
    // Posts first published elsewhere point search engines there instead.
    ...getPosts()
      .filter((post) => !post.canonical)
      .map((post) => ({ url: post.url, lastModified: post.date, priority: 0.7 })),
  ];
}
