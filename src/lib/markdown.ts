import { toString } from "hast-util-to-string";
import rehypeHighlight from "rehype-highlight";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

/** The plugins posts are rendered with. Headings get their ids from `rehype-slug`. */
export const remarkPlugins = [remarkGfm];
export const rehypePlugins = [rehypeSlug, rehypeHighlight];

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
};

/**
 * The `##` headings of a Markdown text with the ids the rendered page gives them.
 * It runs the same plugins as the page, so the ids always match.
 */
export function markdownSections(markdown: string): { id: string; title: string }[] {
  const processor = unified()
    .use(remarkParse)
    .use(remarkPlugins)
    .use(remarkRehype)
    .use(rehypePlugins);
  const tree = processor.runSync(processor.parse(markdown)) as HastNode;

  const sections: { id: string; title: string }[] = [];
  const visit = (node: HastNode) => {
    if (node.type === "element" && node.tagName === "h2") {
      const id = node.properties?.id;
      const className = node.properties?.className;
      // Skips the hidden "Footnotes" heading that GFM adds.
      const hidden = Array.isArray(className) && className.includes("sr-only");
      if (typeof id === "string" && !hidden) {
        sections.push({ id, title: toString(node as Parameters<typeof toString>[0]).trim() });
      }
      return;
    }
    node.children?.forEach(visit);
  };
  visit(tree);
  return sections;
}
