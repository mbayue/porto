import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { getCvData, savedCvData } from "@/lib/github";
import CvDocument from "./CvDocument";

/** Refresh the GitHub figures at most once an hour. */
export const revalidate = 3600;

async function loadCvData() {
  try {
    return await getCvData();
  } catch (error) {
    // A failed refresh must throw, so Next.js keeps serving the last good page.
    const refreshing =
      process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD;
    if (refreshing) throw error;
    console.warn("CV: using the saved GitHub figures.", error);
    return savedCvData;
  }
}

export default async function CvPage() {
  return <CvDocument {...await loadCvData()} />;
}
