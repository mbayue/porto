import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Markdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { profile } from "@/data/profile";
import { getPost, getPosts } from "@/lib/blog";
import { isVideoFile, youtubeId } from "@/lib/media";
import { siteName, siteUrl } from "@/lib/site";
import { PostMeta } from "../PostMeta";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const { title, description } = post;
  return {
    title: `${title} | ${profile.shortName}`,
    description,
    keywords: post.tags,
    alternates: {
      canonical: post.canonical ?? `/blog/${post.slug}`,
      types: { "application/rss+xml": "/rss.xml" },
    },
    openGraph: {
      title,
      description,
      url: `/blog/${post.slug}`,
      siteName,
      type: "article",
      publishedTime: post.date,
      authors: [profile.shortName],
      tags: post.tags,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

const components: Components = {
  // A paragraph that is only a YouTube address becomes a player.
  p: ({ node, children, ...props }) => {
    const only = node?.children.length === 1 ? node.children[0] : undefined;
    if (only?.type === "element" && only.tagName === "a") {
      const href = String(only.properties.href);
      const label = only.children[0];
      const id = label?.type === "text" && label.value === href ? youtubeId(href) : null;
      if (id) {
        return (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}`}
            title="YouTube video player"
            loading="lazy"
            allow="encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        );
      }
    }
    return <p {...props}>{children}</p>;
  },
  a: ({ node: _node, href = "", children, ...props }) => {
    const external = /^https?:/.test(href) && !href.startsWith(siteUrl);
    return (
      <a href={href} {...props} {...(external && { target: "_blank", rel: "noopener noreferrer" })}>
        {children}
      </a>
    );
  },
  // Lets keyboard users scroll code that is wider than the page.
  pre: ({ node: _node, ...props }) => <pre tabIndex={0} {...props} />,
  img: ({ node: _node, alt = "", src, ...props }) =>
    typeof src === "string" && isVideoFile(src) ? (
      <video src={src} aria-label={alt} controls playsInline preload="metadata" />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element -- post images are already sized WebP files
      <img src={src} alt={alt} loading="lazy" decoding="async" {...props} />
    ),
  table: ({ node: _node, ...props }) => (
    <div className="overflow-x-auto">
      <table {...props} />
    </div>
  ),
};

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    keywords: post.tags,
    url: post.url,
    mainEntityOfPage: post.canonical ?? post.url,
    author: { "@type": "Person", name: profile.name, url: siteUrl },
  };

  return (
    <article className="max-w-[756px] mx-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="pb-8 mb-8 border-b border-[#222222]">
        <h1 className="text-2xl sm:text-4xl font-medium tracking-tight leading-tight mb-5">{post.title}</h1>
        <PostMeta post={post} />
        {post.canonical && (
          <p className="mt-4 text-xs text-[#a0a0a0]">
            First published on{" "}
            <a
              href={post.canonical}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#ededed] underline underline-offset-2 hover:text-white"
            >
              {new URL(post.canonical).hostname}
            </a>
            .
          </p>
        )}
      </header>
      <div className="post-body">
        <Markdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeSlug, rehypeHighlight]}
          components={components}
        >
          {post.body}
        </Markdown>
      </div>
    </article>
  );
}
