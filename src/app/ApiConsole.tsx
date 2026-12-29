"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Copy,
  Check,
  ExternalLink,
  Mail,
  ArrowUp,
  Terminal,
  FileText,
  Layers,
  Code2
} from "lucide-react";
import { API_DATA, ROUTES } from "@/data/apiData";
import { siteUrl, siteVersion, siteName } from "@/lib/site";
import { profile } from "@/data/profile";
import type { PostSummary } from "@/lib/blog";

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

type ProjectRow = {
  name: string;
  category?: string;
  description?: string;
  stars?: number;
  tags?: string[];
  url?: string;
};

type ExperienceRow = {
  company: string;
  role: string;
  period: string;
  location?: string;
  highlights?: string[];
};

type ActivityRow = { repo: string; date: string; message: string };

type MessageDraft = {
  status: string;
  timestamp: string;
  sender: string;
  body: string;
  delivery: string;
  action: string;
};

interface JsonNodeProps {
  k: string | null;
  val: JsonValue;
  depth?: number;
}

function preferredScrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

function JsonTree({ k, val, depth = 0 }: JsonNodeProps) {
  const [collapsed, setCollapsed] = useState(false);
  const isArr = Array.isArray(val);
  const isObj = typeof val === "object" && val !== null && !isArr;

  if (!isArr && !isObj) {
    let valClass = "text-[#ededed]";
    let renderedVal = `"${val}"`;

    if (val === null) {
      valClass = "text-[#8a8a8a]";
      renderedVal = "null";
    } else if (typeof val === "number") {
      valClass = "text-white font-medium";
      renderedVal = String(val);
    } else if (typeof val === "boolean") {
      valClass = "text-white font-medium";
      renderedVal = String(val);
    }

    return (
      <div className="font-mono text-[13px] leading-relaxed flex flex-wrap items-baseline break-all [overflow-wrap:anywhere]">
        {k !== null && (
          <>
            <span className="text-[#c8c8c8]">&quot;{k}&quot;</span>
            <span className="text-[#8a8a8a] mr-2">:</span>
          </>
        )}
        <span className={`${valClass} break-all [overflow-wrap:anywhere]`}>{renderedVal}</span>
      </div>
    );
  }

  const keys = isObj ? Object.keys(val as { [key: string]: JsonValue }) : null;
  const count = isArr ? (val as JsonValue[]).length : keys!.length;
  const openBracket = isArr ? "[" : "{";
  const closeBracket = isArr ? "]" : "}";

  return (
    <div className="font-mono text-[13px] leading-relaxed">
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        aria-expanded={!collapsed}
        className="cursor-pointer hover:bg-[#161616] -mx-2 px-2 py-0.5 rounded-[2px] transition-colors flex items-baseline gap-2 group select-none w-full text-left"
      >
        {k !== null && (
          <>
            <span className="text-[#c8c8c8]">&quot;{k}&quot;</span>
            <span className="text-[#8a8a8a]">:</span>
          </>
        )}
        <span className="text-[#999999] font-semibold">{openBracket}</span>
        <span className="text-[#a0a0a0] text-xs group-hover:text-white transition-colors">
          {count} {isArr ? (count === 1 ? "item" : "items") : (count === 1 ? "key" : "keys")}
        </span>
        {collapsed && <span className="text-[#8a8a8a]">… {closeBracket}</span>}
      </button>

      {!collapsed && (
        <div className="pl-4 ml-1.5 border-l border-[#222222] my-0.5 space-y-0.5">
          {isArr
            ? (val as JsonValue[]).map((item, idx) => (
                <JsonTree key={idx} k={String(idx)} val={item} depth={depth + 1} />
              ))
            : keys!.map((keyName) => (
                <JsonTree
                  key={keyName}
                  k={keyName}
                  val={(val as { [key: string]: JsonValue })[keyName]}
                  depth={depth + 1}
                />
              ))}
        </div>
      )}

      {!collapsed && (
        <div className="text-[#999999] font-semibold">{closeBracket}</div>
      )}
    </div>
  );
}

export default function ApiConsole({ posts }: { posts: PostSummary[] }) {
  const [currentPath, setCurrentPath] = useState<string>("/");
  const [viewMode, setViewMode] = useState<"json" | "rendered">("json");
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [msgEmail, setMsgEmail] = useState("");
  const [msgBody, setMsgBody] = useState("");
  const [msgResponse, setMsgResponse] = useState<MessageDraft | null>(null);
  const [liveGithub, setLiveGithub] = useState<Record<string, unknown> | null>(null);
  const [liveProjects, setLiveProjects] = useState<Record<string, unknown> | null>(null);
  const [apiOrigin, setApiOrigin] = useState(siteUrl);

  // Fetch live GitHub data on mount
  useEffect(() => {
    fetch("/api/github")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setLiveGithub(data);
      })
      .catch(() => {});
  }, []);

  // Fetch live project stars on mount (fallback: static API_DATA snapshot)
  useEffect(() => {
    fetch("/api/projects")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setLiveProjects(data);
      })
      .catch(() => {});
  }, []);

  // Use the runtime origin so previews and custom hosts show the right API URL.
  useEffect(() => {
    const syncOrigin = () => setApiOrigin(window.location.origin);
    syncOrigin();
  }, []);

  // Sync with window.location.hash and ?view= after mount (avoids hydration mismatch).
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (ROUTES.some((route) => route.path === hash)) {
        setCurrentPath(hash);
      }
    };
    const syncViewMode = () => {
      const v = new URLSearchParams(window.location.search).get("view");
      if (v === "cards" || v === "rendered") {
        setViewMode("rendered");
      }
    };
    handleHash();
    syncViewMode();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (viewMode === "rendered") {
      url.searchParams.set("view", "cards");
    } else {
      url.searchParams.delete("view");
    }
    window.history.replaceState(null, "", url.toString());
  }, [viewMode]);

  // Warn before leaving with an unsent message in the form
  useEffect(() => {
    if (!msgEmail && !msgBody) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [msgEmail, msgBody]);

  const selectRoute = (path: string) => {
    setCurrentPath(path);
    window.history.pushState(null, "", `#${path}`);
  };

  const currentRouteData = ROUTES.find((r) => r.path === currentPath) || {
    path: currentPath,
    method: "GET" as const,
    desc: "endpoint",
  };

  // Canonical API URL: /api has no trailing slash (Next 308s /api/ -> /api)
  const apiUrl =
    `${apiOrigin}/api${currentPath === "/" ? "" : currentPath}`;

  const responseData = (
    currentPath === "/github" && liveGithub
      ? liveGithub
      : currentPath === "/projects" && liveProjects
        ? liveProjects
        : currentPath === "/blog"
          ? { total: posts.length, data: posts }
          : API_DATA[currentPath]
  ) as JsonValue ?? {
    error: "not_found",
    message: `No endpoint at ${currentPath}.`,
    hint: "GET / lists every route.",
  };

  const gh = responseData as {
    public_repositories?: number;
    followers?: number;
    following?: number;
    public_gists?: number;
    recent_activity?: ActivityRow[];
  };

  const projectRows = (responseData as { data?: ProjectRow[] }).data;

  const copyToClipboard = async (text: string, isCurl: boolean) => {
    try {
      await navigator.clipboard.writeText(text);
      if (isCurl) {
        setCopiedCurl(true);
        setTimeout(() => setCopiedCurl(false), 1500);
      } else {
        setCopiedJson(true);
        setTimeout(() => setCopiedJson(false), 1500);
      }
    } catch {
      // Fallback
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#ededed] font-mono antialiased selection:bg-white selection:text-black">
      {/* Site Header */}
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
              className="inline-flex items-center text-xs font-medium text-white border border-[#222222] hover:border-white px-3 py-1.5 min-h-[36px] transition-colors"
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

      <main id="main-content" className="max-w-[1280px] mx-auto px-4 sm:px-8">
        {/* Masthead */}
        <section className="py-12 sm:py-16 border-b border-[#181818]">
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#b0b0b0] mb-5">
            <span className="text-white border border-[#444444] px-1.5 py-0.5">GET</span>
            <span>/</span>
            <span>service: {profile.slug}</span>
            <span className="text-[#666666]">•</span>
            <span>application/json</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-medium tracking-tight leading-[1.15] max-w-3xl">
            {profile.headline.slice(0, -profile.headlineAccent.length)}
            <span className="text-white underline underline-offset-4">{profile.headlineAccent}</span>
          </h1>

          <p className="mt-5 text-[#b8b8b8] text-[15px] sm:text-base max-w-2xl leading-relaxed">
            I’m <b className="text-white font-medium">{profile.shortName}</b>, a {profile.role.toLowerCase()} based in {profile.location}. I build APIs, optimize database queries, and deploy production services on Linux. This portfolio runs as a queryable API console.
          </p>

          <div className="mt-7 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => {
                document
                  .getElementById("console")
                  ?.scrollIntoView({ behavior: preferredScrollBehavior(), block: "start" });
              }}
              className="px-4 py-2 bg-white text-black font-medium text-[13px] hover:bg-[#e0e0e0] transition-colors inline-flex items-center gap-2"
            >
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Explore Endpoints</span>
            </button>

            <button
              type="button"
              onClick={() => copyToClipboard(`curl ${apiUrl}`, true)}
              className="px-4 py-2 border border-[#222222] text-[#ededed] font-medium text-[13px] hover:border-white transition-colors inline-flex items-center gap-2"
            >
              {copiedCurl ? <Check className="w-3.5 h-3.5 text-[#03b000]" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
              <span aria-live="polite">{copiedCurl ? "Copied curl" : "Copy curl"}</span>
            </button>

            <a
              href={`mailto:${profile.email}`}
              className="px-4 py-2 border border-[#222222] text-[#b8b8b8] hover:text-white hover:border-white transition-colors text-[13px] inline-flex items-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Let’s talk</span>
            </a>
          </div>

          <div className="mt-6 text-[13px] text-[#a8a8a8] border-l-2 border-[#2a2a2a] pl-3 max-w-xl">
            Select an endpoint on the left to inspect raw payloads and schema structures.
          </div>
        </section>

        {/* API Console */}
        <section id="console" className="pt-6 pb-10 sm:pt-8 sm:pb-14 scroll-mt-20">
          <div className="border border-[#222222] bg-[#0a0a0a] grid grid-cols-1 md:grid-cols-[270px_minmax(0,1fr)] lg:grid-cols-[300px_minmax(0,1fr)]">
            {/* Sidebar Routes */}
            <div className="border-b md:border-b-0 md:border-r border-[#222222] bg-[#080808] flex flex-col">
              <div className="p-3 border-b border-[#222222] text-xs tracking-wider uppercase text-[#a0a0a0] flex justify-between items-center">
                <span>Endpoints</span>
                <span>{ROUTES.length} routes</span>
              </div>

              <ul className="divide-y divide-[#161616] flex flex-col overflow-y-auto max-h-[260px] md:max-h-none flex-1">
                {ROUTES.map((route) => {
                  const isActive = currentPath === route.path;
                  return (
                    <li key={route.path} className="w-full">
                      <a
                        href={`#${route.path}`}
                        onClick={() => selectRoute(route.path)}
                        aria-current={isActive ? "page" : undefined}
                        className={`w-full text-left p-3 flex items-start gap-2.5 transition-colors ${
                          isActive
                            ? "bg-[#141414] border-l-2 border-white"
                            : "hover:bg-[#0e0e0e]"
                        }`}
                      >
                        <span
                          className={`text-[11px] font-semibold px-1.5 py-0.5 border shrink-0 ${
                            route.method === "POST"
                              ? "border-white text-white"
                              : "border-[#3a3a3a] text-[#a0a0a0]"
                          }`}
                        >
                          {route.method}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] font-semibold text-white truncate">
                            {route.path}
                          </div>
                          <div className="text-xs text-[#a0a0a0] truncate mt-0.5">
                            {route.desc}
                          </div>
                        </div>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Main Console View */}
            <div className="flex flex-col min-w-0 bg-[#0a0a0a]">
              {/* Request Bar */}
              <div className="p-3 bg-[#101010] border-b border-[#222222] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 border shrink-0 ${
                      currentRouteData.method === "POST"
                        ? "border-white text-white"
                        : "border-[#333333] text-white"
                    }`}
                  >
                    {currentRouteData.method}
                  </span>
                  <span className="text-[13px] text-white truncate" translate="no">
                    {apiUrl}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center border border-[#222222] p-0.5 text-[13px]">
                    <button
                      type="button"
                      aria-pressed={viewMode === "json"}
                      onClick={() => setViewMode("json")}
                      className={`px-3 py-1.5 min-h-[32px] sm:min-h-[30px] transition-colors flex items-center justify-center ${
                        viewMode === "json" ? "bg-white text-black font-semibold" : "text-[#a0a0a0] hover:text-white"
                      }`}
                    >
                      JSON
                    </button>
                    <button
                      type="button"
                      aria-pressed={viewMode === "rendered"}
                      onClick={() => setViewMode("rendered")}
                      className={`px-3 py-1.5 min-h-[32px] sm:min-h-[30px] transition-colors flex items-center justify-center ${
                        viewMode === "rendered" ? "bg-white text-black font-semibold" : "text-[#a0a0a0] hover:text-white"
                      }`}
                    >
                      Cards
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyToClipboard(`curl -s ${apiUrl}`, true)}
                    className="border border-[#222222] px-3 py-1.5 min-h-[32px] sm:min-h-[30px] text-[13px] text-[#a0a0a0] hover:text-white hover:border-white transition-colors inline-flex items-center gap-1.5"
                  >
                    {copiedCurl ? <Check className="w-3.5 h-3.5 text-[#03b000]" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span aria-live="polite">{copiedCurl ? "Copied curl" : "Copy curl"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => copyToClipboard(JSON.stringify(responseData, null, 2), false)}
                    className="border border-[#222222] px-3 py-1.5 min-h-[32px] sm:min-h-[30px] text-[13px] text-[#a0a0a0] hover:text-white hover:border-white transition-colors inline-flex items-center gap-1.5"
                  >
                    {copiedJson ? <Check className="w-3.5 h-3.5 text-[#03b000]" aria-hidden="true" /> : <Code2 className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span aria-live="polite">{copiedJson ? "Copied JSON" : "Copy JSON"}</span>
                  </button>
                </div>
              </div>

              {/* Status Line */}
              <div className="px-4 py-2 border-b border-[#181818] bg-[#0c0c0c] text-[13px] text-[#a0a0a0] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[#03b000] font-semibold">200 OK</span>
                  <span className="text-[#444444]">/</span>
                  <span>application/json</span>
                  {currentPath === "/github" && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#03b000] border border-[#03b000]/40 px-1.5 py-0.5 ml-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#03b000] animate-pulse motion-reduce:animate-none" aria-hidden="true" />
                      <span>{(liveGithub as { _meta?: { status?: string } } | null)?._meta?.status === "live" ? "LIVE SYNC" : "GITHUB"}</span>
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#a0a0a0]">
                  route: {currentPath}
                </div>
              </div>

              {/* Response Body */}
              <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain h-[500px] bg-[#080808]">
                {currentPath === "/messages" ? (
                  <div className="space-y-4">
                    <div className="p-4 border border-[#222222] bg-[#0c0c0c]">
                      <div className="text-xs text-[#a0a0a0] mb-1 font-semibold uppercase tracking-wider">
                        POST /messages
                      </div>
                      <p className="text-[13px] text-[#8f8f8f] mb-4">
                        Compose a message. Submitting opens your email client with the subject and body prefilled; nothing is sent until you send it there.
                      </p>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const payload = {
                            status: "draft_opened",
                            timestamp: new Date().toISOString(),
                            sender: msgEmail || "anonymous_developer",
                            body: msgBody || "(empty message)",
                            delivery: "mail client (mailto)",
                            action: "Prefilled email draft"
                          };
                          setMsgResponse(payload);
                          const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(
                            "Inquiry from " + (msgEmail || "Portfolio Visitor")
                          )}&body=${encodeURIComponent(msgBody)}`;
                          window.location.href = mailto;
                        }}
                        className="space-y-3"
                      >
                        <div>
                          <label htmlFor="msg-email" className="block text-xs text-[#a8a8a8] mb-1 font-mono">
                            {`"sender_email"`}: string
                          </label>
                          <input
                            id="msg-email"
                            name="sender_email"
                            type="email"
                            autoComplete="email"
                            spellCheck={false}
                            value={msgEmail}
                            onChange={(e) => setMsgEmail(e.target.value)}
                            placeholder="your.email@company.com…"
                            required
                            aria-required="true"
                            className="w-full bg-black border border-[#222222] px-3 py-1.5 text-[13px] text-white font-mono focus:border-white"
                          />
                        </div>
                        <div>
                          <label htmlFor="msg-body" className="block text-xs text-[#a8a8a8] mb-1 font-mono">
                            {`"body"`}: string
                          </label>
                          <textarea
                            id="msg-body"
                            name="body"
                            value={msgBody}
                            onChange={(e) => setMsgBody(e.target.value)}
                            placeholder="Type your message, opportunity, or question…"
                            required
                            aria-required="true"
                            autoComplete="off"
                            rows={3}
                            className="w-full bg-black border border-[#222222] px-3 py-1.5 text-[13px] text-white font-mono focus:border-white resize-none"
                          />
                        </div>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-white text-black text-[13px] font-semibold hover:bg-[#e0e0e0] transition-colors inline-flex items-center gap-2"
                        >
                          <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Open email draft</span>
                        </button>
                      </form>
                    </div>

                    {msgResponse && (
                      <div role="status" aria-live="polite" className="p-3 border border-[#03b000]/40 bg-[#061405]">
                        <div className="text-xs text-[#03b000] font-semibold mb-1">
                          Draft opened in your mail client
                        </div>
                        <pre className="text-[13px] text-[#b8f5b4] whitespace-pre-wrap break-words">
                          {JSON.stringify(msgResponse, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                ) : viewMode === "json" ? (
                  <div className="space-y-1">
                    <JsonTree k={null} val={responseData} />
                  </div>
                ) : (
                  /* Rendered View */
                  <div className="space-y-4">
                    {currentPath === "/projects" ? (
                      <div className="space-y-3">
                        <div className="text-[13px] text-[#a8a8a8] pb-2 border-b border-[#222222]">
                          {projectRows?.length ?? profile.projects.length} shipped engineering projects
                        </div>
                        {!projectRows?.length && (
                          <div className="p-3 border border-[#222222] bg-[#0f0f0f] text-[13px] text-[#a8a8a8]">
                            No projects to show right now.
                          </div>
                        )}
                        {projectRows?.map((p) => (
                          <div key={p.name} className="p-3 border border-[#222222] bg-[#0f0f0f]">
                            <div className="flex justify-between items-baseline gap-2 min-w-0">
                              <a
                                href={p.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-semibold text-white hover:underline inline-flex items-center gap-1"
                              >
                                <span>{p.name}</span>
                                <ExternalLink className="w-3 h-3 text-[#666666]" aria-hidden="true" />
                              </a>
                              <div className="flex items-center gap-2 shrink-0">
                                {typeof p.stars === "number" && (
                                  <span className="text-[11px] text-[#a8a8a8] font-mono">
                                    ★ {p.stars}
                                  </span>
                                )}
                                <span className="text-[11px] uppercase text-[#999999] border border-[#222222] px-1.5 py-0.5">
                                  {p.category}
                                </span>
                              </div>
                            </div>
                            <p className="mt-1.5 text-xs text-[#aaaaaa] leading-relaxed">
                              {p.description}
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-1">
                              {p.tags?.map((t: string) => (
                                <span key={t} className="text-[11px] text-[#a8a8a8] bg-[#141414] border border-[#222222] px-1.5 py-0.5">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : currentPath === "/blog" ? (
                      <div className="space-y-3">
                        {posts.map((post) => (
                          <div key={post.slug} className="p-3 border border-[#222222] bg-[#0f0f0f]">
                            <Link href={`/blog/${post.slug}`} className="font-semibold text-white hover:underline">
                              {post.title}
                            </Link>
                            <p className="mt-1.5 text-xs text-[#aaaaaa] leading-relaxed">{post.description}</p>
                            <p className="mt-2 text-[11px] text-[#a8a8a8]">
                              {post.date} • {post.reading_minutes} min read
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : currentPath === "/experience" ? (
                      <div className="space-y-4">
                        {(responseData as { data?: ExperienceRow[] }).data?.map((exp) => (
                          <div key={exp.company} className="p-4 border border-[#222222] bg-[#0f0f0f]">
                            <div className="flex justify-between items-baseline">
                              <h2 className="text-sm font-semibold text-white">{exp.company}</h2>
                              <span className="text-[13px] text-[#a8a8a8]">{exp.period}</span>
                            </div>
                            <div className="text-[13px] text-[#aaaaaa] mt-0.5">{exp.role} • {exp.location}</div>
                            <ul className="mt-3 space-y-1.5 text-[13px] text-[#a8a8a8]">
                              {exp.highlights?.map((h: string, idx: number) => (
                                <li key={idx} className="relative pl-3 before:content-['•'] before:absolute before:left-0 before:text-white">
                                  {h}
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : currentPath === "/github" ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div className="p-3 border border-[#222222] bg-[#0f0f0f]">
                            <div className="text-[11px] uppercase text-[#999999]">Public Repos</div>
                            <div className="text-xl font-semibold text-white mt-0.5 tabular-nums">
                              {gh.public_repositories ?? "—"}
                            </div>
                          </div>
                          <div className="p-3 border border-[#222222] bg-[#0f0f0f]">
                            <div className="text-[11px] uppercase text-[#999999]">Followers</div>
                            <div className="text-xl font-semibold text-white mt-0.5 tabular-nums">
                              {gh.followers ?? "—"}
                            </div>
                          </div>
                          <div className="p-3 border border-[#222222] bg-[#0f0f0f]">
                            <div className="text-[11px] uppercase text-[#999999]">Following</div>
                            <div className="text-xl font-semibold text-white mt-0.5 tabular-nums">
                              {gh.following ?? "—"}
                            </div>
                          </div>
                          <div className="p-3 border border-[#222222] bg-[#0f0f0f]">
                            <div className="text-[11px] uppercase text-[#999999]">Public Gists</div>
                            <div className="text-xl font-semibold text-white mt-0.5 tabular-nums">
                              {gh.public_gists ?? "—"}
                            </div>
                          </div>
                        </div>

                        {(gh.recent_activity?.length ?? 0) > 0 && (
                          <div className="p-4 border border-[#222222] bg-[#0f0f0f] space-y-3">
                            <div className="text-[13px] text-[#a8a8a8] font-semibold uppercase tracking-wider">
                              Recent Commit & Activity Stream
                            </div>
                            <div className="divide-y divide-[#1b1b1b]">
                              {gh.recent_activity?.map((act, idx) => (
                                <div key={idx} className="py-2 flex justify-between items-baseline gap-2">
                                  <div className="min-w-0">
                                    <span className="text-[13px] text-white font-mono">{act.repo}</span>
                                    <p className="text-[13px] text-[#a8a8a8] truncate">{act.message}</p>
                                  </div>
                                  <span className="text-xs text-[#a0a0a0] flex-shrink-0">{act.date}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-4 border border-[#222222] bg-[#0f0f0f] space-y-3">
                        <pre className="text-xs text-[#ededed] whitespace-pre-wrap break-words leading-relaxed">
                          {JSON.stringify(responseData, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {/* Direct Action helpers inside Console */}
                <div className="mt-6 pt-4 border-t border-[#181818] flex flex-wrap gap-2">
                  {currentPath === "/projects" && (
                    <a
                      href={`https://github.com/${profile.github}?tab=repositories`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 border border-[#333333] text-white hover:border-white text-xs inline-flex items-center gap-1.5 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      <span>All GitHub repositories</span>
                    </a>
                  )}

                  {currentPath === "/blog" && (
                    <Link
                      href="/blog"
                      className="px-3 py-1.5 bg-white text-black text-xs font-medium hover:bg-[#e0e0e0] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <FileText className="w-3 h-3" aria-hidden="true" />
                      <span>Read the blog</span>
                    </Link>
                  )}

                  {currentPath === "/experience" && (
                    <Link
                      href="/cv"
                      className="px-3 py-1.5 bg-white text-black text-xs font-medium hover:bg-[#e0e0e0] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <FileText className="w-3 h-3" aria-hidden="true" />
                      <span>View complete CV sheet</span>
                    </Link>
                  )}

                  {currentPath === "/github" && (
                    <a
                      href={`https://github.com/${profile.github}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 border border-[#333333] text-white hover:border-white text-xs inline-flex items-center gap-1.5 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      <span>Open github.com/{profile.github}</span>
                    </a>
                  )}

                  {currentPath === "/contact" && (
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`mailto:${profile.email}`}
                        className="px-3 py-1.5 bg-white text-black text-xs font-medium hover:bg-[#e0e0e0] inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Mail className="w-3 h-3" aria-hidden="true" />
                        <span>Email directly</span>
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(profile.email);
                          setCopiedEmail(true);
                          setTimeout(() => setCopiedEmail(false), 1500);
                        }}
                        className="px-3 py-1.5 border border-[#333333] text-white hover:border-white text-xs inline-flex items-center gap-1.5 transition-colors"
                      >
                        {copiedEmail ? <Check className="w-3 h-3 text-[#03b000]" aria-hidden="true" /> : <Copy className="w-3 h-3" aria-hidden="true" />}
                        <span aria-live="polite">{copiedEmail ? "Copied" : "Copy email address"}</span>
                      </button>
                      <a
                        href={`https://github.com/${profile.github}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 border border-[#333333] text-white hover:border-white text-xs inline-flex items-center gap-1.5 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        <span>GitHub</span>
                      </a>
                      <a
                        href={profile.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 border border-[#333333] text-white hover:border-white text-xs inline-flex items-center gap-1.5 transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        <span>LinkedIn</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Console Foot Note */}
              <div className="p-3 border-t border-[#222222] bg-[#0c0c0c] text-xs text-[#a0a0a0] flex flex-wrap items-center justify-between gap-2">
                <span>Tip: Click any brace or key to collapse a node</span>
                <span className="text-[#a0a0a0]" translate="no">curl {apiUrl}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Below Console: Architecture & Terminal Cards */}
        <section className="py-10 border-t border-[#181818] space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="#/architecture"
              onClick={() => selectRoute("/architecture")}
              className="block p-5 border border-[#1c1c1c] bg-[#080808] hover:border-[#444444] transition-colors group"
            >
              <div className="text-xs text-white font-semibold flex items-center gap-1.5 group-hover:underline">
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>GET /architecture</span>
              </div>
              <p className="mt-2 text-[13px] text-[#a8a8a8] leading-relaxed">
                Layered request lifecycle: reverse proxy, application runtime, databases, and background queue workers.
              </p>
            </a>

            <a
              href="#/projects"
              onClick={() => selectRoute("/projects")}
              className="block p-5 border border-[#1c1c1c] bg-[#080808] hover:border-[#444444] transition-colors group"
            >
              <div className="text-xs text-white font-semibold flex items-center gap-1.5 group-hover:underline">
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>GET /projects</span>
              </div>
              <p className="mt-2 text-[13px] text-[#a8a8a8] leading-relaxed">
                {profile.projects.length} shipped tools and web applications with source repositories, stars, and technology stacks.
              </p>
            </a>

            <a
              href="#/messages"
              onClick={() => selectRoute("/messages")}
              className="block p-5 border border-[#1c1c1c] bg-[#080808] hover:border-[#444444] transition-colors group"
            >
              <div className="text-xs text-white font-semibold flex items-center gap-1.5 group-hover:underline">
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>POST /messages</span>
              </div>
              <p className="mt-2 text-[13px] text-[#a8a8a8] leading-relaxed">
                Interactive contact endpoint. Opens a prefilled email draft in your mail client.
              </p>
            </a>
          </div>

          {/* Terminal Curl Snippet */}
          <div className="p-4 sm:p-5 border border-[#1c1c1c] bg-[#050505] overflow-x-auto text-[13px] leading-6">
            <div className="text-[#a0a0a0] select-none"># Query live from your own terminal</div>
            <div className="mt-1 text-white font-medium flex items-center gap-2">
              <span className="text-[#03b000] select-none">$</span>
              <span translate="no">curl -s {apiOrigin}/api/projects | jq &apos;.data[].name&apos;</span>
            </div>
            <div className="mt-2 text-[#b8b8b8] space-y-1">
              {profile.projects.map((project) => (
                <div key={project.name}>&quot;{project.name}&quot;</div>
              ))}
            </div>
          </div>

          {/* Social Channels */}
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
              {profile.linkedin.replace(/^https?:\/\//, "")}
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="py-1 hover:text-white transition-colors inline-flex items-center min-h-[36px]"
            >
              {profile.email}
            </a>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 border-t border-[#181818] flex flex-wrap items-center justify-between gap-4 text-sm text-[#a8a8a8]">
          <p>© {new Intl.DateTimeFormat(undefined, { year: "numeric" }).format(new Date())} {profile.shortName}. Built in Indonesia.</p>
          <div className="flex items-center gap-6">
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
      </main>
    </div>
  );
}
