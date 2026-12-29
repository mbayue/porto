import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/data/profile";
import { getPosts, postSections } from "@/lib/blog";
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
  const posts = getPosts();
  const [latest, ...older] = posts;
  const sections = latest ? postSections(latest) : [];

  return (
    <div className="py-12 sm:py-16">
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#b0b0b0] mb-5">
        <span className="text-white border border-[#444444] px-1.5 py-0.5">GET</span>
        <span>/blog</span>
        <span className="text-[#666666]" aria-hidden="true">•</span>
        <span>{posts.length === 1 ? "1 post" : `${posts.length} posts`}</span>
        <span className="text-[#666666]" aria-hidden="true">•</span>
        <a href="/rss.xml" className="underline underline-offset-4 hover:text-white">
          RSS
        </a>
      </div>
      <h1 className="text-3xl sm:text-5xl font-medium tracking-tight leading-[1.15]">Blog</h1>
      <p className="mt-5 text-[15px] sm:text-base text-[#b8b8b8] leading-relaxed max-w-3xl">
        How I built things, why I chose what I chose, and what the numbers said.
      </p>

      {latest && (
        <article className="relative mt-10 grid border border-[#222222] bg-[#0a0a0a] hover:border-[#555555] transition-colors lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="flex flex-col p-5 sm:p-8">
            <h2 className="text-xl sm:text-3xl font-medium leading-tight tracking-tight text-white">
              <Link
                href={`/blog/${latest.slug}`}
                className="hover:underline underline-offset-4 after:absolute after:inset-0"
              >
                {latest.title}
              </Link>
            </h2>
            <p className="mt-4 mb-8 max-w-2xl text-[15px] text-[#b0b0b0] leading-relaxed">{latest.description}</p>
            <div className="mt-auto">
              <PostMeta post={latest} />
            </div>
          </div>
          {sections.length > 0 && (
            <div className="hidden lg:block p-8 border-l border-[#222222]">
              <h3 className="text-[13px] font-semibold text-white">In this post</h3>
              <ul className="mt-4 space-y-3 text-[13px] text-[#a8a8a8] leading-relaxed">
                {sections.map(({ id, title }) => (
                  <li key={id}>{title}</li>
                ))}
              </ul>
            </div>
          )}
        </article>
      )}

      {older.length > 0 && (
        <ul className="mt-8 border-t border-[#222222]">
          {older.map((post) => (
            <li
              key={post.slug}
              className="relative grid gap-x-8 gap-y-3 py-6 border-b border-[#222222] sm:px-8 hover:bg-[#0a0a0a] transition-colors lg:grid-cols-[minmax(0,1fr)_368px]"
            >
              <div>
                <h2 className="text-lg font-semibold leading-snug text-white">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="hover:underline underline-offset-4 after:absolute after:inset-0"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 text-[13px] text-[#a8a8a8] leading-relaxed">{post.description}</p>
              </div>
              <div className="lg:pt-1">
                <PostMeta post={post} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
