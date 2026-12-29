import { getPosts, summarize } from "@/lib/blog";
import ApiConsole from "./ApiConsole";

export default function HomePage() {
  return <ApiConsole posts={getPosts().map(summarize)} />;
}
