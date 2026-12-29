import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";
import { formatPostDate, getPost, getPosts } from "@/lib/blog";
import { siteName } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `Blog post by ${profile.shortName}`;

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map(({ slug }) => ({ slug }));
}

export default async function PostImage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#000000",
          color: "#ffffff",
          border: "2px solid #333333",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#b0b0b0" }}>{`${siteName} / blog`}</div>
        <div style={{ display: "flex", fontSize: 64, lineHeight: 1.15 }}>{post.title}</div>
        <div style={{ display: "flex", fontSize: 30, color: "#b0b0b0" }}>
          {`${profile.shortName} • ${formatPostDate(post.date)} • ${post.reading_minutes} min read`}
        </div>
      </div>
    ),
    size
  );
}
