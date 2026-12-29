import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Markdown, { type Components } from "react-markdown";
import { profile } from "@/data/profile";
import { getPost, getPosts, postSections } from "@/lib/blog";
import { captionsFor, publicImageSize } from "@/lib/imageSize";
import { rehypePlugins, remarkPlugins } from "@/lib/markdown";
import { isExternalLink, isVideoFile, youtubeId } from "@/lib/media";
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

function YouTubePlayer({ id, title }: { id: string; title?: string }) {
  return (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}`}
      // Each player needs its own name, so screen reader users can tell them apart.
      title={title ? `YouTube video: ${title}` : `YouTube video ${id}`}
      loading="lazy"
      allow="encrypted-media; picture-in-picture; fullscreen"
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}

const components: Components = {
  // A paragraph that is only a YouTube address becomes a player.
  p: ({ node, children, ...props }) => {
    const only = node?.children.length === 1 ? node.children[0] : undefined;
    if (only?.type === "element" && only.tagName === "a") {
      const href = String(only.properties.href);
      const label = only.children[0];
      const id = label?.type === "text" && label.value === href ? youtubeId(href) : null;
      if (id) return <YouTubePlayer id={id} />;
    }
    return <p {...props}>{children}</p>;
  },
  a: ({ node: _node, href = "", children, ...props }) => {
    const external = isExternalLink(href, siteUrl);
    return (
      <a href={href} {...props} {...(external && { target: "_blank", rel: "noopener noreferrer" })}>
        {children}
      </a>
    );
  },
  // Lets keyboard users scroll code that is wider than the page.
  pre: ({ node: _node, ...props }) => <pre tabIndex={0} {...props} />,
  img: ({ node: _node, alt = "", src, ...props }) => {
    if (typeof src !== "string") return null;
    // `![What it shows](https://youtu.be/…)` becomes a player named after its alt text.
    const videoId = youtubeId(src);
    if (videoId) return <YouTubePlayer id={videoId} title={alt} />;
    if (isVideoFile(src)) {
      const captions = captionsFor(src);
      return (
        <video src={src} aria-label={alt} controls playsInline preload="metadata">
          {captions && <track kind="captions" src={captions} srcLang="en" label="English" default />}
        </video>
      );
    }
    // Width and height let the browser reserve the space before the image loads.
    const size = publicImageSize(src);
    return (
      // eslint-disable-next-line @next/next/no-img-element -- post images are already sized WebP files
      <img src={src} alt={alt} loading="lazy" decoding="async" {...size} {...props} />
    );
  },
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

  const sections = postSections(post);

  return (
    <article className="py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="pb-10 border-b border-[#181818]">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 mb-5 text-[13px] text-[#b0b0b0] underline-offset-4 hover:text-white hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>All posts</span>
        </Link>
        <h1 className="mb-6 max-w-4xl text-2xl sm:text-4xl font-medium tracking-tight leading-[1.15]">{post.title}</h1>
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
      <div className="pt-10 grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="post-body min-w-0 max-w-[800px]">
          <Markdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={components}>
            {post.body}
          </Markdown>
        </div>
        {sections.length > 1 && (
          <nav aria-labelledby="sections-heading" className="hidden lg:block">
            <div className="sticky top-[102px] pl-6 border-l border-[#222222]">
              <h2 id="sections-heading" className="text-[13px] font-semibold text-white">
                In this post
              </h2>
              <ul className="mt-4 space-y-3 text-[13px] text-[#a8a8a8] leading-relaxed">
                {sections.map(({ id, title }) => (
                  <li key={id}>
                    <a href={`#${id}`} className="hover:text-white hover:underline underline-offset-4">
                      {title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        )}
      </div>
    </article>
  );
}
