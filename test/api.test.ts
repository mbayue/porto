import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { NextRequest } from "next/server";
import { GET as getRoot } from "@/app/api/route";
import { GET, POST } from "@/app/api/[...route]/route";
import { GET as getBlog } from "@/app/api/blog/route";
import { ROUTES } from "@/data/apiData";
import { profile } from "@/data/profile";
import { mockGithub, restoreGithub } from "./mockGithub";

function call(handler: typeof GET | typeof POST, path: string) {
  return handler(new NextRequest(`https://bayue.my.id/api${path}`), {
    params: Promise.resolve({ route: path.slice(1).split("/") }),
  });
}

beforeEach(() => {
  mockGithub({});
});
afterEach(restoreGithub);

describe("public API", () => {
  test("the root lists every endpoint shown in the console", async () => {
    const { endpoints } = await (await getRoot()).json();
    const shown = ROUTES.map((route) => route.path).filter((path) => path !== "/");
    expect(endpoints.toSorted()).toEqual(shown.toSorted());
  });

  for (const route of ROUTES.filter(({ path }) => path !== "/")) {
    test(`${route.method} ${route.path} responds with JSON`, async () => {
      const res =
        route.path === "/blog"
          ? await getBlog()
          : await call(route.method === "POST" ? POST : GET, route.path);
      expect(res.status).toBe(200);
      expect(res.headers.get("access-control-allow-origin")).toBe("*");
      expect(Object.keys(await res.json()).length).toBeGreaterThan(0);
    });
  }

  test("projects use live star counts and keep the saved data for the rest", async () => {
    mockGithub({ "/repos/mbayue/pia-scrap": { stargazers_count: 99 } });
    const body = await (await call(GET, "/projects")).json();
    expect(body.data).toHaveLength(profile.projects.length);
    expect(body.data.find((p: { name: string }) => p.name === "pia-scrap").stars).toBe(99);
    expect(body._meta).toMatchObject({ status: "partial", resolved_stars: 1 });
    // The homepage's link to a project's blog post is not part of the API.
    expect(profile.projects.some((p) => "post" in p)).toBe(true);
    for (const project of body.data) expect(project).not.toHaveProperty("post");
  });

  test("unknown paths return 404 and wrong methods return 405", async () => {
    expect((await call(GET, "/nope")).status).toBe(404);
    expect((await call(GET, "/messages")).status).toBe(405);
    expect((await call(POST, "/projects")).status).toBe(405);
  });
});
