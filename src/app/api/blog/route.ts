import { NextResponse } from "next/server";
import { getPosts, summarize } from "@/lib/blog";

export const dynamic = "force-static";

export async function GET() {
  const data = getPosts().map(summarize);
  return NextResponse.json(
    { total: data.length, data },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=3600",
      },
    }
  );
}
