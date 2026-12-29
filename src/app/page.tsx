import { getPosts, summarize } from "@/lib/blog";
import { loadCvData } from "@/lib/github";
import ApiConsole from "./ApiConsole";
import WorkOverview from "./WorkOverview";

/** Refresh project stars at most once an hour. */
export const revalidate = 3600;

export default async function HomePage() {
  const posts = getPosts().map(summarize);
  const { projects } = await loadCvData();
  return (
    <ApiConsole posts={posts}>
      <WorkOverview projects={projects} posts={posts} />
    </ApiConsole>
  );
}
