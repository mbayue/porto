import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
import { GET as getPostApi } from "@/app/api/blog/[slug]/route";
import { GET as getRss } from "@/app/rss.xml/route";
import sitemap from "@/app/sitemap";
import { profile } from "@/data/profile";
import { getPosts, parsePost, postSections } from "@/lib/blog";
import { publicImageSize, readImageSize } from "@/lib/imageSize";
import { rehypePlugins, remarkPlugins } from "@/lib/markdown";
import { isExternalLink, isVideoFile, youtubeId } from "@/lib/media";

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

  test("accepts a byte order mark and details that end the file", () => {
    expect(parsePost("hello", `\uFEFF---\n${details}\n---\nText`).body).toBe("Text");
    expect(parsePost("hello", `---\n${details}\n---`)).toMatchObject({ title: "Hello", body: "" });
  });

  test("lists its sections with the ids used in the page, ignoring code", () => {
    const body = [
      "## Using `bun`",
      "```md\n## Not a section\n```",
      "### The result",
      "## The **result**",
      "## See [the docs](https://bun.sh)",
      "## Setup ##",
      "## The _final_ step",
      "````md\n```\n## Still code\n```\n````",
      "> ## Quoted",
      "## Done[^1]",
      "[^1]: A footnote.",
    ].join("\n\n");
    const post = parsePost("hello", `---\n${details}\n---\n${body}`);
    const sections = postSections(post);
    expect(sections).toEqual([
      { id: "using-bun", title: "Using bun" },
      { id: "the-result-1", title: "The result" },
      { id: "see-the-docs", title: "See the docs" },
      { id: "setup", title: "Setup" },
      { id: "the-final-step", title: "The final step" },
      { id: "quoted", title: "Quoted" },
      { id: "done1", title: "Done1" },
    ]);

    for (const { body, ids } of [
      { body: post.body, ids: sections },
      ...getPosts().map((post) => ({ body: post.body, ids: postSections(post) })),
    ]) {
      const html = renderToStaticMarkup(
        createElement(Markdown, { remarkPlugins, rehypePlugins }, body)
      );
      const rendered = [...html.matchAll(/<h2 id="([^"]+)"/g)].map(([, id]) => id);
      expect(ids.map(({ id }) => id)).toEqual(rendered);
    }
  });

  test("names the file and the problem when details are missing", () => {
    expect(() => parsePost("hello", "Just text")).toThrow("content/blog/hello.md must start with");
    expect(() => parsePost("hello", "---\ntitle: Hello\n---\nText")).toThrow("needs a description");
    for (const date of ["2026-13-45", "2026-02-30", "2026-04-31"]) {
      expect(() => parsePost("hello", `---\n${details.replace("2026-12-31", date)}\n---\nText`)).toThrow(
        "needs a date"
      );
    }
    expect(parsePost("hello", `---\n${details.replace("2026-12-31", "2028-02-29")}\n---\nText`).date).toBe(
      "2028-02-29"
    );
  });

  test("needs a canonical to be a full web address", () => {
    for (const canonical of ["dev.to/you/post", "/blog/hello", "javascript:alert(1)", "[1, 2]"]) {
      expect(() => parsePost("hello", `---\n${details}\ncanonical: ${canonical}\n---\nText`)).toThrow(
        "needs a canonical"
      );
    }
    expect(
      parsePost("hello", `---\n${details}\ncanonical: https://dev.to/you/post\n---\nText`).canonical
    ).toBe("https://dev.to/you/post");
  });
});

describe("links", () => {
  test("open other sites in a new tab, judged by origin", () => {
    const site = "https://bayue.my.id";
    expect(isExternalLink("https://dev.to/post", site)).toBe(true);
    expect(isExternalLink("https://bayue.my.id.example.com", site)).toBe(true);
    expect(isExternalLink("//other.site/page", site)).toBe(true);
    expect(isExternalLink("https://bayue.my.id/blog", site)).toBe(false);
    expect(isExternalLink("/cv", site)).toBe(false);
    expect(isExternalLink("#setup", site)).toBe(false);
    expect(isExternalLink("mailto:me@example.com", site)).toBe(false);
  });
});

describe("images", () => {
  test("read their size from the file", () => {
    for (const post of getPosts()) {
      for (const [, src] of post.body.matchAll(/!\[[^\]]*\]\((\/[^)\s]+\.(?:webp|png))/g)) {
        const size = publicImageSize(src);
        expect(size?.width).toBeGreaterThan(0);
        expect(size?.height).toBeGreaterThan(0);
      }
    }
    // A 1×1 PNG.
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "base64"
    );
    expect(readImageSize(png)).toEqual({ width: 1, height: 1 });
    // The three kinds of WebP, made with sharp.
    for (const [base64, width, height] of [
      ["UklGRjwAAABXRUJQVlA4IDAAAADQAQCdASoDAAIAAUAmJaACdLoB+AADsAD+8ut//NgVzXPv9//S4P0uD9Lg/9KQAAA=", 3, 2],
      ["UklGRhwAAABXRUJQVlA4TA8AAAAvAkAAAAcQ/Y/+ByKi/wEA", 3, 2],
      [
        "UklGRkgAAABXRUJQVlA4WAoAAAAQAAAABAAAAwAAQUxQSAoAAAABB1DAiAhERP8DVlA4IBgAAAAwAQCdASoFAAQAAUAmJaQAA3AA/v02aAA=",
        5,
        4,
      ],
    ] as const) {
      expect(readImageSize(Buffer.from(base64, "base64"))).toEqual({ width, height });
    }
    expect(readImageSize(Buffer.from("not an image"))).toBeNull();
    expect(publicImageSize("/../package.json")).toBeNull();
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
        if (youtubeId(src)) continue;
        expect(src).toStartWith("/");
        expect(existsSync(join("public", src))).toBe(true);
      }
    }
  });

  test("linked from projects exist", () => {
    const slugs = posts.map((post) => post.slug);
    for (const project of profile.projects) {
      if (project.post) expect(slugs).toContain(project.post);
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
