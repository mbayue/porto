import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { markdownSections } from "@/lib/markdown";
import { siteUrl } from "@/lib/site";

export { formatPostDate } from "@/lib/postDate";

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
  // A byte order mark (some Windows editors add one) and a file that ends right
  // after the closing --- are both fine.
  const match = source
    .replace(/^\uFEFF/, "")
    .match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n([\s\S]*))?$/);
  if (!match) throw new Error(`content/blog/${slug}.md must start with a --- details block.`);

  const details = (parse(match[1]) ?? {}) as Record<string, unknown>;
  for (const field of ["title", "description", "date"]) {
    if (typeof details[field] !== "string" || !details[field]) {
      throw new Error(`content/blog/${slug}.md needs a ${field}.`);
    }
  }
  const date = details.date as string;
  // Comparing after a round trip rejects days that don't exist, such as 2026-02-30,
  // which Date would otherwise move into the next month.
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(Date.parse(date)) ||
    new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date
  ) {
    throw new Error(`content/blog/${slug}.md needs a date like 2026-12-31.`);
  }

  const { canonical } = details;
  if (
    canonical !== undefined &&
    (typeof canonical !== "string" ||
      !URL.canParse(canonical) ||
      !/^https?:$/.test(new URL(canonical).protocol))
  ) {
    throw new Error(`content/blog/${slug}.md needs a canonical like https://dev.to/you/post.`);
  }

  const body = (match[2] ?? "").trim();
  return {
    slug,
    title: details.title as string,
    description: details.description as string,
    date,
    tags: Array.isArray(details.tags) ? details.tags.map(String) : [],
    reading_minutes: Math.max(1, Math.round(body.split(/\s+/).length / WORDS_PER_MINUTE)),
    url: `${siteUrl}/blog/${slug}`,
    ...(typeof canonical === "string" && { canonical }),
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

/** The post's `##` headings as plain text, with the ids they have on the page. */
export function postSections(post: Post): { id: string; title: string }[] {
  return markdownSections(post.body);
}
