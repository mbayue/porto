import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/data/profile";
import { getPosts } from "@/lib/blog";
import { siteName } from "@/lib/site";
import { PostMeta } from "./PostMeta";

const title = `Blog | ${profile.shortName}`;
const description = `Technical write-ups by ${profile.shortName}: how projects were built, the decisions behind them, and what was measured.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/rss.xml" } },
  openGraph: {
    title,
    description,
    url: "/blog",
    siteName,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
};

export default function BlogPage() {
  return (
    <>
      <h1 className="text-3xl sm:text-5xl font-medium tracking-tight">Blog</h1>
      <p className="mt-4 text-[15px] text-[#b8b8b8] leading-relaxed max-w-2xl">
        How I built things, why I chose what I chose, and what the numbers said.
      </p>

      <ul className="mt-10 space-y-4">
        {getPosts().map((post) => (
          <li
            key={post.slug}
            className="relative p-5 border border-[#222222] bg-[#0a0a0a] hover:border-[#555555] transition-colors"
          >
            <h2 className="text-lg font-semibold leading-snug text-white">
              <Link href={`/blog/${post.slug}`} className="hover:underline underline-offset-4 after:absolute after:inset-0">
                {post.title}
              </Link>
            </h2>
            <p className="mt-2 mb-4 text-[13px] text-[#a8a8a8] leading-relaxed">{post.description}</p>
            <PostMeta post={post} />
          </li>
        ))}
      </ul>
    </>
  );
}
