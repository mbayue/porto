"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { profile } from "@/data/profile";
import { preferredScrollBehavior } from "@/lib/scroll";
import { displayUrl } from "@/lib/site";

export function SocialLinks() {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-3 pt-2 text-sm text-[#c8c8c8]">
      <a
        href={`https://github.com/${profile.github}`}
        target="_blank"
        rel="noopener noreferrer"
        className="py-1 hover:text-white transition-colors inline-flex items-center min-h-[36px]"
      >
        github.com/{profile.github}
      </a>
      <a
        href={profile.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        className="py-1 hover:text-white transition-colors inline-flex items-center min-h-[36px]"
      >
        {displayUrl(profile.linkedin)}
      </a>
      <a
        href={`mailto:${profile.email}`}
        className="py-1 hover:text-white transition-colors inline-flex items-center min-h-[36px]"
      >
        {profile.email}
      </a>
    </div>
  );
}

const builtIn = process.env.BUILD_YEAR ? Number(process.env.BUILD_YEAR) : null;
const noUpdates = () => () => {};

/**
 * The current year. Prebuilt HTML carries the build year, and the browser
 * switches to its own year after hydrating, so the two never mismatch.
 */
function useYear(): number | null {
  return useSyncExternalStore(noUpdates, () => new Date().getFullYear(), () => builtIn);
}

/** The footer shared by the homepage and the blog. */
export default function SiteFooter() {
  const year = useYear();
  return (
    <footer className="py-8 border-t border-[#181818] flex flex-wrap items-center justify-between gap-4 text-sm text-[#a8a8a8]">
      <p>©{year && ` ${year}`} {profile.shortName}. Built in Indonesia.</p>
      <div className="flex flex-wrap items-center gap-x-6">
        <Link href="/blog" className="py-1 hover:text-white transition-colors underline underline-offset-2 inline-flex items-center min-h-[36px]">
          Blog
        </Link>
        <Link href="/cv" className="py-1 hover:text-white transition-colors underline underline-offset-2 inline-flex items-center min-h-[36px]">
          Printable CV (/cv)
        </Link>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: preferredScrollBehavior() })}
          className="py-1 hover:text-white transition-colors inline-flex items-center gap-1 min-h-[36px]"
        >
          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to top</span>
        </button>
      </div>
    </footer>
  );
}
