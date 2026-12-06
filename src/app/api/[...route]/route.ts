import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { API_DATA } from "@/data/apiData";
import { getLiveGithubData, getRepoStars } from "@/lib/github";

const GITHUB_REPO = /^https:\/\/github\.com\/([^/]+\/[^/]+)\/?$/;

function repoOf(project: { url?: string }): string | null {
  const match = project.url?.match(GITHUB_REPO);
  return match?.[1] ?? null;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ route: string[] }> }
) {
  const resolvedParams = await params;
  const path = "/" + (resolvedParams.route?.join("/") || "");

  if (path === "/github") {
    const liveData = await getLiveGithubData();
    return NextResponse.json(liveData, {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=60",
      },
    });
  }

  if (path === "/projects") {
    const base = API_DATA["/projects"] as {
      total: number;
      data: Array<{ url?: string; stars?: number }>;
    };
    const names = base.data
      .map((project: { url?: string }) => repoOf(project))
      .filter((name: string | null): name is string => name !== null);
    const stars = await getRepoStars(names);
    const resolved = names.filter((name) => stars[name] !== undefined).length;
    const status =
      resolved === 0 ? "cached" : resolved === names.length ? "live" : "partial";
    const source =
      resolved === 0
        ? "snapshot_fallback"
        : resolved === names.length
          ? "api.github.com"
          : "api.github.com (partial)";
    const data = base.data.map((project: { url?: string; stars?: number }) => {
      const name = repoOf(project);
      return name !== null && stars[name] !== undefined
        ? { ...project, stars: stars[name] }
        : project;
    });
    return NextResponse.json(
      {
        ...base,
        data,
        _meta: {
          source,
          status,
          resolved_stars: resolved,
          total_repos: names.length,
        },
      },
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=300",
        },
      }
    );
  }

  if (path === "/messages") {
    return NextResponse.json(
      { error: "method_not_allowed", message: "Use POST to open a message draft." },
      { status: 405, headers: { Allow: "POST" } }
    );
  }

  if (API_DATA[path]) {
    return NextResponse.json(API_DATA[path], {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  return NextResponse.json(
    {
      error: "not_found",
      message: `No endpoint at ${path}.`,
      hint: "GET /api lists all available routes.",
    },
    { status: 404 }
  );
}

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ route: string[] }> }
) {
  const resolvedParams = await params;
  const path = "/" + (resolvedParams.route?.join("/") || "");

  if (path === "/messages") {
    return NextResponse.json(API_DATA["/messages"], {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json(
    { error: "method_not_allowed", message: "Only GET supported on this route." },
    { status: 405 }
  );
}
