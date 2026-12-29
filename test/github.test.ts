import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { API_DATA } from "@/data/apiData";
import { profile } from "@/data/profile";
import { getCvData, getLiveGithubData } from "@/lib/github";
import { mockGithub, restoreGithub } from "./mockGithub";

const user = { public_repos: 48, followers: 36, created_at: "2020-08-01T00:00:00Z" };
const userPath = "/users/mbayue";
const eventsPath = "/users/mbayue/events/public";

function pullRequestEvent(action: string, number: number) {
  return {
    type: "PullRequestEvent",
    created_at: "2026-12-28T10:00:00Z",
    repo: { name: "mbayue/kubik" },
    payload: { action, number, pull_request: { number } },
  };
}

async function messages() {
  const { recent_activity } = (await getLiveGithubData()) as {
    recent_activity: { message: string }[];
  };
  return recent_activity.map((entry) => entry.message);
}

beforeEach(restoreGithub);
afterEach(restoreGithub);

describe("GitHub activity feed", () => {
  test("shows pull request titles, looking up each pull request once", async () => {
    const calls = mockGithub({
      [userPath]: user,
      [eventsPath]: [pullRequestEvent("merged", 34), pullRequestEvent("opened", 34)],
      "/repos/mbayue/kubik/pulls/34": { title: "Add local Docker provider" },
    });

    expect(await messages()).toEqual([
      "Merged PR: Add local Docker provider",
      "Opened PR: Add local Docker provider",
    ]);
    expect(calls.filter((path) => path.includes("/pulls/"))).toHaveLength(1);
  });

  test("still lists a pull request when its title can't be loaded", async () => {
    mockGithub({ [userPath]: user, [eventsPath]: [pullRequestEvent("opened", 34)] });
    expect(await messages()).toEqual(["Opened pull request"]);
  });

  test("shows the first line of a pushed commit's message", async () => {
    mockGithub({
      [userPath]: user,
      [eventsPath]: [
        {
          type: "PushEvent",
          created_at: "2026-12-28T10:00:00Z",
          repo: { name: "mbayue/kubik" },
          payload: { head: "abc123", ref: "refs/heads/main" },
        },
      ],
      "/repos/mbayue/kubik/commits/abc123": { commit: { message: "fix: retry\n\nDetails" } },
    });
    expect(await messages()).toEqual(["fix: retry"]);
  });

  test("falls back to the saved snapshot when GitHub is unavailable", async () => {
    mockGithub({});
    expect(await getLiveGithubData()).toMatchObject({
      ...(API_DATA["/github"] as object),
      _meta: { source: "snapshot_fallback", status: "cached" },
    });
  });
});

describe("CV figures", () => {
  const repo = (name: string, language: string | null, stars: number, extra = {}) => ({
    full_name: `mbayue/${name}`,
    private: false,
    fork: false,
    stargazers_count: stars,
    language,
    ...extra,
  });
  const reposPath = "/users/mbayue/repos";

  test("count original public repositories, their stars and main languages", async () => {
    mockGithub({
      [userPath]: user,
      [reposPath]: [
        repo("pia-scrap", "Python", 20),
        repo("kubik", "TypeScript", 1),
        repo("macro", "TypeScript", 2),
        repo("mbayue", null, 0),
        repo("cypy", "Python", 50, { fork: true }),
        repo("secret", "Go", 9, { private: true }),
      ],
    });
    const { github, projects } = await getCvData();
    expect(github).toEqual({
      public_repositories: 5,
      original_projects: 4,
      repository_stars: 23,
      followers: 36,
      languages: { TypeScript: 66.7, Python: 33.3 },
    });
    expect(Object.keys(github.languages)).toEqual(["TypeScript", "Python"]);
    expect(projects.map((p) => p.name)).toEqual(profile.projects.map((p) => p.name));
    expect(projects.find((p) => p.name === "pia-scrap")?.stars).toBe(20);
  });

  test("fail instead of returning partial figures, so the last good page is kept", async () => {
    mockGithub({ [userPath]: user });
    await expect(getCvData()).rejects.toThrow("GitHub 404");
    mockGithub({ [reposPath]: [repo("kubik", "TypeScript", 1)] });
    await expect(getCvData()).rejects.toThrow("GitHub 404");
  });
});
