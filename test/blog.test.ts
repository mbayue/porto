import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import rehypeSlug from "rehype-slug";
import { GET as getPostApi } from "@/app/api/blog/[slug]/route";
import { GET as getRss } from "@/app/rss.xml/route";
import sitemap from "@/app/sitemap";
import { getPosts, parsePost, postSections } from "@/lib/blog";
import { isVideoFile, youtubeId } from "@/lib/media";

const details = "title: Hello\ndescription: A post\ndate: 2026-12-31";
const callApi = (slug: string) =>
  getPostApi(new Request(`https://bayue.my.id/api/blog/${slug}`), {
    params: Promise.resolve({ slug }),
  });

describe("reading a post", () => {
  test("separates the details from the text", () => {
    expect(parsePost("hello", `---\n${details}\ntags: [go]\n---\n\nText\n\n---\n\nMore`)).toMatchObject({
      title: "Hello",
      date: "2026-12-31",
      tags: ["go"],
      reading_minutes: 1,
      url: expect.stringMatching(/\/blog\/hello$/),
      body: "Text\n\n---\n\nMore",
    });
  });

  test("accepts Windows line endings", () => {
    expect(parsePost("hello", `---\n${details}\n---\nText`.replaceAll("\n", "\r\n")).body).toBe("Text");
  });

  test("lists its sections with the ids used in the page, ignoring code", () => {
    const body =
      "## Using `bun`\n\n```md\n## Not a section\n```\n\n### The result\n\n## The **result**\n\n## See [the docs](https://bun.sh)";
    const post = parsePost("hello", `---\n${details}\n---\n${body}`);
    const sections = postSections(post);
    expect(sections).toEqual([
      { id: "using-bun", title: "Using bun" },
      { id: "the-result-1", title: "The result" },
      { id: "see-the-docs", title: "See the docs" },
    ]);

    for (const { body, ids } of [
      { body: post.body, ids: sections },
      ...getPosts().map((post) => ({ body: post.body, ids: postSections(post) })),
    ]) {
      const html = renderToStaticMarkup(
        createElement(Markdown, { rehypePlugins: [rehypeSlug] }, body)
      );
      const rendered = [...html.matchAll(/<h2 id="([^"]+)"/g)].map(([, id]) => id);
      expect(ids.map(({ id }) => id)).toEqual(rendered);
    }
  });

  test("names the file and the problem when details are missing", () => {
    expect(() => parsePost("hello", "Just text")).toThrow("content/blog/hello.md must start with");
    expect(() => parsePost("hello", "---\ntitle: Hello\n---\nText")).toThrow("needs a description");
    expect(() => parsePost("hello", `---\n${details.replace("2026-12-31", "2026-13-45")}\n---\nText`)).toThrow(
      "needs a date"
    );
  });
});

describe("video", () => {
  test("recognises the usual YouTube addresses", () => {
    for (const url of [
      "https://youtu.be/z1wPeOaswhY",
      "https://youtu.be/z1wPeOaswhY?t=30",
      "https://www.youtube.com/watch?v=z1wPeOaswhY&t=30s",
      "https://youtube.com/shorts/z1wPeOaswhY",
    ]) {
      expect(youtubeId(url)).toBe("z1wPeOaswhY");
    }
  });

  test("leaves other links alone", () => {
    for (const url of [
      "https://www.youtube.com/@someone",
      "https://example.com/watch?v=z1wPeOaswhY",
      "https://youtu.be/bad",
      "/blog",
    ]) {
      expect(youtubeId(url)).toBeNull();
    }
  });

  test("tells video files from images", () => {
    expect(isVideoFile("/blog/post/demo.mp4")).toBe(true);
    expect(isVideoFile("/blog/post/demo.webp")).toBe(false);
  });
});

describe("published posts", () => {
  const posts = getPosts();

  test("are listed newest first", () => {
    const dates = posts.map((post) => post.date);
    expect(dates.length).toBeGreaterThan(0);
    expect(dates).toEqual(dates.toSorted().reverse());
  });

  test("only use images that exist on this site", () => {
    for (const post of posts) {
      for (const [, src] of post.body.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)) {
        expect(src).toStartWith("/");
        expect(existsSync(join("public", src))).toBe(true);
      }
    }
  });

  test("are available from the API, which 404s for unknown posts", async () => {
    expect(await (await callApi(posts[0].slug)).json()).toEqual(posts[0]);
    expect((await callApi("nope")).status).toBe(404);
  });

  test("appear in RSS, and in the sitemap only when this site is the original", async () => {
    const rss = await (await getRss()).text();
    const urls = sitemap().map((entry) => entry.url);
    for (const post of posts) {
      expect(rss).toContain(`<link>${post.url}</link>`);
      expect(urls.includes(post.url)).toBe(!post.canonical);
    }
  });
});
