import Link from "next/link";
import { ArrowLeft, Rss } from "lucide-react";
import { profile } from "@/data/profile";
import { siteName } from "@/lib/site";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-black text-[#ededed] font-mono antialiased selection:bg-white selection:text-black">
      <header className="sticky top-0 z-50 bg-black/90 backdrop-blur-md border-b border-[#222222]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-[62px] flex items-center justify-between gap-4 text-[13px]">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[#a0a0a0]">
            <Link href="/" className="inline-flex items-center gap-1.5 py-2 font-semibold text-white hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span translate="no">{siteName}</span>
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog" className="py-2 hover:text-white hover:underline">
              blog
            </Link>
          </nav>
          <a href="/rss.xml" className="inline-flex items-center gap-1.5 py-2 text-[#a0a0a0] hover:text-white">
            <Rss className="w-3.5 h-3.5" aria-hidden="true" />
            <span>RSS</span>
          </a>
        </div>
      </header>

      <main id="main-content" className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
        {children}
      </main>

      <footer className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 border-t border-[#181818] flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-[#a8a8a8]">
        <p>Written by {profile.shortName}, {profile.role.toLowerCase()} in {profile.location}.</p>
        <div className="flex gap-6">
          <a href={`mailto:${profile.email}`} className="py-1 underline underline-offset-2 hover:text-white">
            Email
          </a>
          <Link href="/cv" className="py-1 underline underline-offset-2 hover:text-white">
            CV
          </Link>
        </div>
      </footer>
    </div>
  );
}
