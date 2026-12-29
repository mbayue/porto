import { NextResponse } from "next/server";
import { getPost } from "@/lib/blog";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) {
    return NextResponse.json(
      {
        error: "not_found",
        message: `No post named ${slug}.`,
        hint: "GET /api/blog lists every post.",
      },
      { status: 404 }
    );
  }
  return NextResponse.json(post, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
