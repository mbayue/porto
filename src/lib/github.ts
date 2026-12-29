import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { API_DATA } from "@/data/apiData";
import { profile } from "@/data/profile";

type GithubEvent = {
  type?: string;
  created_at?: string;
  repo?: { name?: string };
  payload?: {
    commits?: Array<{ message?: string }>;
    head?: string;
    ref?: string;
    size?: number;
    distinct_size?: number;
    ref_type?: string;
    action?: string;
    number?: number;
    pull_request?: { title?: string; number?: number };
    issue?: { title?: string };
  };
};

type CommitEvent = GithubEvent & {
  repo: { name: string };
  payload: { head: string };
};

type GithubActivity = { repo: string; date: string; message: string };

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

async function getCommitMessagesGraphQL(
  events: CommitEvent[],
  headers: Record<string, string>
): Promise<Record<string, string>> {
  if (events.length === 0) return {};

  let query = "query {\n";
  events.forEach((e, i) => {
    const [owner, name] = e.repo.name.split("/");
    query += `  repo${i}: repository(owner: "${owner}", name: "${name}") {
    object(oid: "${e.payload.head}") {
      ... on Commit { message }
    }
  }\n`;
  });
  query += "}";

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        ...headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 3600 },
    });
    if (!res.ok) return {};
    const { data } = await res.json();
    const results: Record<string, string> = {};
    if (data) {
      events.forEach((e, i) => {
        const msg = data[`repo${i}`]?.object?.message;
        if (msg) results[e.payload.head] = msg;
      });
    }
    return results;
  } catch {
    return {};
  }
}

async function getCommitMessage(repoName: string, sha: string, headers: Record<string, string>) {
  try {
    const res = await fetch(`https://api.github.com/repos/${repoName}/commits/${sha}`, {
      headers,
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.commit?.message || null;
  } catch {
    return null;
  }
}

/** `owner/name#number` for a pull request event whose payload carries no title. */
function untitledPullRequest(event: GithubEvent): string | null {
  if (event.type !== "PullRequestEvent" || event.payload?.pull_request?.title) return null;
  const number = event.payload?.number ?? event.payload?.pull_request?.number;
  return event.repo?.name && number ? `${event.repo.name}#${number}` : null;
}

/**
 * GitHub's events API leaves titles out of pull request payloads, so look them
 * up. Opened and merged events for one pull request share a single request.
 */
async function getPullRequestTitles(
  events: GithubEvent[],
  headers: Record<string, string>
): Promise<Record<string, string>> {
  const keys = new Set(
    events.map(untitledPullRequest).filter((key): key is string => key !== null)
  );
  const titles: Record<string, string> = {};
  await Promise.all(
    [...keys].map(async (key) => {
      const [repoName, number] = key.split("#");
      try {
        const res = await fetch(`https://api.github.com/repos/${repoName}/pulls/${number}`, {
          headers,
          signal: AbortSignal.timeout(5000),
          next: { revalidate: 3600 },
        });
        if (!res.ok) return;
        const { title } = await res.json();
        if (title) titles[key] = title;
      } catch {
        // The feed falls back to a message without the title.
      }
    })
  );
  return titles;
}

export async function getLiveGithubData() {
  try {
    const token = process.env.GITHUB_PAT || process.env.GITHUB_TOKEN;
    const username = process.env.GITHUB_USERNAME || profile.github || "mbayue";

    const headers: Record<string, string> = {
      Accept: "application/vnd.github+json",
      "User-Agent": "mbayue-portfolio",
    };

    if (token) {
      headers.Authorization = token.startsWith("github_pat_")
        ? `Bearer ${token.trim()}`
        : `token ${token.trim()}`;
    }

    const [userRes, eventsRes] = await Promise.allSettled([
      fetch(`https://api.github.com/users/${username}`, {
        headers,
        next: { revalidate: 300 },
      }),
      fetch(`https://api.github.com/users/${username}/events/public?per_page=15`, {
        headers,
        next: { revalidate: 300 },
      }),
    ]);

    if (userRes.status !== "fulfilled" || !userRes.value.ok) {
      return {
        ...(API_DATA["/github"] as Record<string, unknown>),
        _meta: { source: "snapshot_fallback", status: "cached" },
      };
    }

    const userData = await userRes.value.json();
    let recentActivity: GithubActivity[] =
      (API_DATA["/github"] as { recent_activity?: GithubActivity[] }).recent_activity ?? [];

    if (eventsRes.status === "fulfilled" && eventsRes.value.ok) {
      const events = await eventsRes.value.json();
      if (Array.isArray(events) && events.length > 0) {
        const slicedEvents = events.slice(0, 6) as GithubEvent[];
        let commitMessageMap: Record<string, string> = {};
        const pullRequestTitles = getPullRequestTitles(slicedEvents, headers);

        const eventsToFetch = slicedEvents.filter((e): e is CommitEvent => {
          if (e.type !== "PushEvent") return false;
          const commits = Array.isArray(e.payload?.commits) ? e.payload.commits : [];
          const commitMsg = commits.find(
            (c) => c?.message && c.message.trim().length > 0
          )?.message;
          return !commitMsg && Boolean(e.payload?.head) && Boolean(e.repo?.name);
        });

        if (eventsToFetch.length > 0) {
          if (token) {
            const graphQLMessages = await getCommitMessagesGraphQL(eventsToFetch, headers);
            commitMessageMap = graphQLMessages;
            const missingEvents = eventsToFetch.filter(
              (e) => !commitMessageMap[e.payload.head]
            );
            if (missingEvents.length > 0) {
              const msgs = await Promise.all(
                missingEvents.map((e) =>
                  getCommitMessage(e.repo.name, e.payload.head, headers)
                )
              );
              missingEvents.forEach((e, i) => {
                if (msgs[i]) commitMessageMap[e.payload.head] = msgs[i] as string;
              });
            }
          } else {
            const msgs = await Promise.all(
              eventsToFetch.map((e) =>
                getCommitMessage(e.repo.name, e.payload.head, headers)
              )
            );
            eventsToFetch.forEach((e, i) => {
              if (msgs[i]) commitMessageMap[e.payload.head] = msgs[i] as string;
            });
          }
        }

        const titles = await pullRequestTitles;
        recentActivity = slicedEvents.map((e) => {
          let message = "Repository activity";

          if (e.type === "PushEvent") {
            const commits = Array.isArray(e.payload?.commits) ? e.payload.commits : [];
            let commitMsg = commits.find(
              (c) => c?.message && c.message.trim().length > 0
            )?.message;

            if (!commitMsg && e.payload?.head) {
              commitMsg = commitMessageMap[e.payload.head];
            }

            if (commitMsg) {
              message = commitMsg.split("\n")[0];
            } else if (e.payload?.ref) {
              const branch = e.payload.ref.replace("refs/heads/", "");
              const count = e.payload.size || e.payload.distinct_size || commits.length;
              message = count > 1 ? `Pushed ${count} commits to ${branch}` : `Pushed to ${branch}`;
            } else {
              message = "Pushed code changes";
            }
          } else if (e.type === "WatchEvent") {
            message = "Starred repository";
          } else if (e.type === "CreateEvent") {
            const refType = e.payload?.ref_type || "repository";
            const ref = e.payload?.ref ? ` ${e.payload.ref}` : "";
            message = `Created ${refType}${ref}`;
          } else if (e.type === "PullRequestEvent") {
            const action = capitalize(e.payload?.action || "opened");
            const title =
              e.payload?.pull_request?.title ?? titles[untitledPullRequest(e) ?? ""];
            message = title ? `${action} PR: ${title}` : `${action} pull request`;
          } else if (e.type === "IssuesEvent") {
            const action = capitalize(e.payload?.action || "opened");
            const title = e.payload?.issue?.title;
            message = title ? `${action} issue: ${title}` : `${action} issue`;
          } else if (e.type === "ForkEvent") {
            message = `Forked repository`;
          }

          const dateStr = new Date(e.created_at ?? 0).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            timeZone: "UTC",
          });

          return {
            repo: e.repo?.name || "mbayue",
            date: dateStr,
            message,
          };
        });
      }
    }

    return {
      public_repositories: userData.public_repos,
      followers: userData.followers,
      following: userData.following,
      public_gists: userData.public_gists,
      profile_url: userData.html_url,
      account_created: new Date(userData.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
      }),
      recent_activity: recentActivity,
      _meta: {
        source: "api.github.com",
        status: "live",
        synced_at: new Date().toISOString(),
      },
    };
  } catch {
    return {
      ...(API_DATA["/github"] as Record<string, unknown>),
      _meta: { source: "snapshot_fallback", status: "cached" },
    };
  }
}

/** Current star counts for the given repositories, keyed by `owner/name`. */
export async function getRepoStars(
  fullNames: readonly string[]
): Promise<Record<string, number>> {
  if (fullNames.length === 0) return {};

  const token = process.env.GITHUB_PAT || process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "mbayue-portfolio",
  };
  if (token) {
    headers.Authorization = token.startsWith("github_pat_")
      ? `Bearer ${token.trim()}`
      : `token ${token.trim()}`;
  }

  const results = await Promise.allSettled(
    fullNames.map(async (fullName) => {
      const res = await fetch(`https://api.github.com/repos/${fullName}`, {
        headers,
        signal: AbortSignal.timeout(5000),
        next: { revalidate: 3600 },
      });
      if (!res.ok) throw new Error(`GitHub ${res.status}`);
      const data = await res.json();
      if (typeof data.stargazers_count !== "number") {
        throw new Error("missing stargazers_count");
      }
      return [fullName, data.stargazers_count] as const;
    })
  );

  const stars: Record<string, number> = {};
  for (const result of results) {
    if (result.status === "fulfilled") {
      stars[result.value[0]] = result.value[1];
    }
  }
  return stars;
}

export type PublicWork = {
  public_repositories: number;
  original_projects: number;
  repository_stars: number;
  followers: number;
  /** Percentage of original repositories by main language, largest first. */
  languages: Record<string, number>;
};

export type CvProject = {
  name: string;
  category: string;
  description: string;
  tags: string[];
  url: string;
  stars?: number;
  /** Slug of the blog post about the project. */
  post?: string;
};

type GithubRepo = {
  full_name: string;
  private: boolean;
  fork: boolean;
  stargazers_count: number;
  language: string | null;
};

async function getPublicRepos(
  username: string,
  headers: Record<string, string>
): Promise<GithubRepo[]> {
  const repos: GithubRepo[] = [];
  for (let page = 1; ; page++) {
    const res = await fetch(
      `https://api.github.com/users/${username}/repos?per_page=100&page=${page}`,
      { headers, signal: AbortSignal.timeout(5000), next: { revalidate: 3600 } }
    );
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const batch = (await res.json()) as GithubRepo[];
    repos.push(...batch.filter((repo) => !repo.private));
    if (batch.length < 100) return repos;
  }
}

function languageShares(repos: GithubRepo[]): Record<string, number> {
  const counts = new Map<string, number>();
  for (const { language } of repos) {
    if (language) counts.set(language, (counts.get(language) ?? 0) + 1);
  }
  const total = [...counts.values()].reduce((sum, count) => sum + count, 0);
  return Object.fromEntries(
    [...counts]
      .sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
      .map(([language, count]) => [language, Math.round((count / total) * 1000) / 10])
  );
}

export type CvData = { github: PublicWork; projects: CvProject[] };

/** The figures saved in the repository, for when GitHub has never been reached. */
const savedCvData: CvData = {
  github: API_DATA["/github"] as PublicWork,
  projects: profile.projects,
};

/** Current GitHub figures for the CV. Throws when GitHub can't be reached. */
export async function getCvData(): Promise<CvData> {
  const token = (process.env.GITHUB_PAT || process.env.GITHUB_TOKEN)?.trim();
  const username = process.env.GITHUB_USERNAME || profile.github;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "mbayue-portfolio",
    ...(token && { Authorization: `Bearer ${token}` }),
  };

  const [userRes, repos] = await Promise.all([
    fetch(`https://api.github.com/users/${username}`, {
      headers,
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 3600 },
    }),
    getPublicRepos(username, headers),
  ]);
  if (!userRes.ok) throw new Error(`GitHub ${userRes.status}`);
  const user = await userRes.json();

  const originals = repos.filter((repo) => !repo.fork);
  const starsByUrl = new Map(
    repos.map((repo) => [`https://github.com/${repo.full_name}`, repo.stargazers_count])
  );
  return {
    github: {
      public_repositories: repos.length,
      original_projects: originals.length,
      repository_stars: originals.reduce((sum, repo) => sum + repo.stargazers_count, 0),
      followers: user.followers,
      languages: languageShares(originals),
    },
    projects: profile.projects.map((project): CvProject => {
      const stars = starsByUrl.get(project.url);
      return stars === undefined ? project : { ...project, stars };
    }),
  };
}

/** `getCvData` for hourly-refreshed pages, using the saved figures only when no live page exists. */
export async function loadCvData(): Promise<CvData> {
  try {
    return await getCvData();
  } catch (error) {
    // A failed refresh must throw, so Next.js keeps serving the last good page.
    const refreshing =
      process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD;
    if (refreshing) throw error;
    console.warn("Using the saved GitHub figures.", error);
    return savedCvData;
  }
}
