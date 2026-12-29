import Link from "next/link";
import { FileText } from "lucide-react";
import { siteName, siteVersion } from "@/lib/site";

/** The header shared by the homepage and the blog. */
export default function SiteHeader({ current }: { current?: "blog" }) {
  return (
    <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-md border-b border-[#222222]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-[62px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="font-semibold text-sm tracking-tight text-white flex items-center gap-1.5 py-2">
            <span translate="no">{siteName}</span>
          </Link>
          <span className="text-xs text-[#b0b0b0] border border-[#222222] px-2 py-0.5">
            {siteVersion}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#03b000] border border-[#03b000]/40 px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#03b000] animate-pulse motion-reduce:animate-none" aria-hidden="true" />
            <span>200 OK</span>
          </span>

          <Link
            href="/blog"
            aria-current={current === "blog" ? "true" : undefined}
            className={`inline-flex items-center text-xs font-medium text-white border hover:border-white px-3 py-1.5 min-h-[36px] transition-colors ${
              current === "blog" ? "border-white" : "border-[#222222]"
            }`}
          >
            Blog
          </Link>

          <Link
            href="/cv"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-black bg-white hover:bg-[#e0e0e0] border border-white px-3 py-1.5 min-h-[36px] transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Get my CV</span>
            <span className="sm:hidden">CV</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
