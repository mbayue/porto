const realFetch = globalThis.fetch;
const tokenNames = ["GITHUB_PAT", "GITHUB_TOKEN", "GITHUB_USERNAME"] as const;
const realEnv = tokenNames.map((name) => [name, process.env[name]] as const);

/** Serves `responses` by GitHub API path and 404s the rest. Returns the paths requested. */
export function mockGithub(responses: Record<string, unknown>): string[] {
  const calls: string[] = [];
  for (const name of tokenNames) delete process.env[name];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const { pathname } = new URL(input instanceof Request ? input.url : input);
    calls.push(pathname);
    return pathname in responses
      ? Response.json(responses[pathname])
      : Response.json({ message: "Not Found" }, { status: 404 });
  }) as typeof fetch;
  return calls;
}

export function restoreGithub() {
  globalThis.fetch = realFetch;
  for (const [name, value] of realEnv) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
}
