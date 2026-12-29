import { formatPostDate, type PostSummary } from "@/lib/blog";

export function PostMeta({ post }: { post: PostSummary }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#a0a0a0]">
      <time dateTime={post.date}>{formatPostDate(post.date)}</time>
      <span aria-hidden="true">•</span>
      <span>{post.reading_minutes} min read</span>
      {post.tags.length > 0 && (
        <ul aria-label="Tags" className="flex flex-wrap gap-1">
          {post.tags.map((tag) => (
            <li key={tag} className="text-[11px] bg-[#141414] border border-[#222222] px-1.5 py-0.5">
              {tag}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
