import { loadCvData } from "@/lib/github";
import CvDocument from "./CvDocument";

/** Refresh the GitHub figures at most once an hour. */
export const revalidate = 3600;

export default async function CvPage() {
  return <CvDocument {...await loadCvData()} />;
}
