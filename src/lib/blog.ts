import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import GithubSlugger from "github-slugger";
import { parse } from "yaml";
import { siteUrl } from "@/lib/site";

export interface PostSummary {
  slug: string;
  title: string;
  description: string;
  /** Publication day as YYYY-MM-DD. */
  date: string;
  tags: string[];
  reading_minutes: number;
  url: string;
  /** Where the post first appeared, when that isn't this site. */
  canonical?: string;
}

export interface Post extends PostSummary {
  /** Markdown body, without the front matter. */
  body: string;
}

const POSTS_DIR = join(process.cwd(), "content/blog");
const WORDS_PER_MINUTE = 230;

/** Reads one Markdown file. Throws on missing details, so a bad post fails the build. */
export function parsePost(slug: string, source: string): Post {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`content/blog/${slug}.md must start with a --- details block.`);

  const details = (parse(match[1]) ?? {}) as Record<string, unknown>;
  for (const field of ["title", "description", "date"]) {
    if (typeof details[field] !== "string" || !details[field]) {
      throw new Error(`content/blog/${slug}.md needs a ${field}.`);
    }
  }
  const date = details.date as string;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    throw new Error(`content/blog/${slug}.md needs a date like 2026-12-31.`);
  }

  const body = match[2].trim();
  return {
    slug,
    title: details.title as string,
    description: details.description as string,
    date,
    tags: Array.isArray(details.tags) ? details.tags.map(String) : [],
    reading_minutes: Math.max(1, Math.round(body.split(/\s+/).length / WORDS_PER_MINUTE)),
    url: `${siteUrl}/blog/${slug}`,
    ...(typeof details.canonical === "string" && { canonical: details.canonical }),
    body,
  };
}

/** Every post, newest first. */
export function getPosts(): Post[] {
  return readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => parsePost(file.slice(0, -3), readFileSync(join(POSTS_DIR, file), "utf8")))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((post) => post.slug === slug);
}

export function summarize(post: Post): PostSummary {
  const { body: _body, ...summary } = post;
  return summary;
}

/** The post's `##` headings as plain text, with the ids that `rehype-slug` gives them. */
export function postSections(post: Post): { id: string; title: string }[] {
  const prose = post.body.replace(/^(```|~~~)[\s\S]*?^\1/gm, "");
  const slugger = new GithubSlugger();
  return [...prose.matchAll(/^(#{1,6}) +(.+)$/gm)]
    .map(([, level, text]) => {
      const title = text.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[`*]/g, "").trim();
      return { level, title, id: slugger.slug(title) };
    })
    .filter(({ level }) => level === "##")
    .map(({ id, title }) => ({ id, title }));
}

export function formatPostDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
