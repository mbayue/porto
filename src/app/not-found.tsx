import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="min-h-screen bg-black text-[#ededed] font-mono flex items-center justify-center px-6"
    >
      <div className="w-full max-w-lg border border-[#222222] bg-[#080808]">
        <div className="flex items-center justify-between border-b border-[#222222] px-4 py-2 text-[11px] text-[#888888]">
          <span className="uppercase tracking-wider">Route not found</span>
          <span className="text-[#ff5f56]">404 Not Found</span>
        </div>
        <div className="p-6 space-y-4">
          <h1 className="text-3xl font-medium tracking-tight">Nothing at this route.</h1>
          <p className="text-sm text-[#888888] leading-relaxed">
            The path you requested does not exist. The console routes live under the hash
            (<span className="text-[#ededed]">#/projects</span>,
            <span className="text-[#ededed]"> #/experience</span>, …), and the API lives under{" "}
            <span className="text-[#ededed]">/api</span>.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              href="/"
              className="px-4 py-2 bg-white text-black text-xs font-semibold hover:bg-[#e0e0e0]"
            >
              Back to console
            </Link>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- /api is a route handler, not a page */}
            <a
              href="/api"
              className="px-4 py-2 border border-[#333333] text-xs hover:border-white"
            >
              GET /api
            </a>
            <Link
              href="/cv"
              className="px-4 py-2 border border-[#333333] text-xs hover:border-white"
            >
              Printable CV
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
