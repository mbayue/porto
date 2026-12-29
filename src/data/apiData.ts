import { profile } from "./profile";
import { siteName, siteUrl, siteVersion } from "@/lib/site";

export interface ApiRoute {
  path: string;
  method: "GET" | "POST";
  desc: string;
}

export const ROUTES: ApiRoute[] = [
  { path: "/", method: "GET", desc: "service root and engineer record" },
  { path: "/about", method: "GET", desc: "background and focus areas" },
  { path: "/architecture", method: "GET", desc: "request lifecycle and system layout" },
  { path: "/projects", method: "GET", desc: `${profile.projects.length} shipped engineering tools` },
  { path: "/stack", method: "GET", desc: "languages, databases, platforms" },
  { path: "/experience", method: "GET", desc: "roles and production history" },
  { path: "/blog", method: "GET", desc: "technical write-ups" },
  { path: "/github", method: "GET", desc: "repository metrics and commits" },
  { path: "/contact", method: "GET", desc: "communication channels" },
  { path: "/messages", method: "POST", desc: "open an email draft" },
];

export const API_DATA: Record<string, unknown> = {
  "/": {
    service: siteName,
    version: siteVersion,
    status: "healthy",
    engineer: {
      name: profile.shortName,
      role: profile.role,
      location: profile.location,
      headline: profile.headline,
      intro: profile.intro,
      available_for: profile.availableFor,
    },
    endpoints: [
      "/about",
      "/architecture",
      "/projects",
      "/stack",
      "/experience",
      "/blog",
      "/github",
      "/contact",
      "/messages"
    ]
  },
  "/about": {
    heading: profile.tagline,
    lines: [
      "Production service maintenance.",
      "Database tuning and API design."
    ],
    bio: profile.summary,
    focus: profile.focus,
    cv: `${siteUrl}/cv`
  },
  "/architecture": {
    concept: "Server-side pipeline",
    pipeline: [
      "Client request",
      "Edge / CDN",
      "Reverse proxy / HTTPS",
      "Node.js runtime / Next.js app",
      "Database / cache / workers"
    ],
    components: {
      database: "PostgreSQL, MongoDB, MySQL, Redis.",
      worker: "Async queues, scheduled tasks, and webhook listeners.",
      networking: "REST endpoints, auth middleware, and rate limits."
    },
    closing: "Standard layered request-response pipeline.",
    tools: [
      "Node.js",
      "TypeScript",
      "Go",
      "PostgreSQL",
      "MongoDB",
      "AWS",
      "Google Cloud",
      "Docker"
    ]
  },
  "/projects": {
    total: profile.projects.length,
    // `post` only links a project to its write-up on the homepage.
    data: profile.projects.map(({ post: _post, ...project }) => project)
  },
  "/stack": {
    backend: {
      summary: "Server logic and service design.",
      items: profile.skills.backend
    },
    databases: {
      summary: "Relational, document, and cache storage.",
      items: profile.skills.databases
    },
    cloud_operations: {
      summary: "Deployment, containers, and maintenance.",
      items: profile.skills.cloud_operations
    },
    foundations: profile.education.map((entry) => {
      const foundation = { school: entry.institution, program: entry.degree };
      return /[-–]/.test(entry.year)
        ? { ...foundation, period: entry.year }
        : { ...foundation, year: entry.year };
    })
  },
  "/experience": {
    data: profile.experience.map((entry) => ({
      company: entry.company,
      role: entry.role,
      period: entry.period,
      location: entry.location,
      highlights: entry.responsibilities
    }))
  },
  "/github": {
    public_repositories: 48,
    original_projects: 31,
    repository_stars: 25,
    followers: 36,
    // Share of original public repositories by main language.
    languages: {
      JavaScript: 42.9,
      TypeScript: 35.7,
      Python: 7.1,
      Go: 3.6,
      Java: 3.6,
      Rust: 3.6,
      PowerShell: 3.6
    },
    note: "Snapshot of public GitHub data from 29 Dec 2026. Languages count each original repository once, by its main language.",
    recent_activity: [
      {
        repo: `${profile.github}/kubik`,
        date: "Dec 29",
        message: "docs(research): add BoxLite and Smol Machines provider research"
      },
      {
        repo: `${profile.github}/kubik`,
        date: "Dec 28",
        message: "feat(boat): add boat.dev provider across SDK, Convex, MCP, CLI, Worker and docs"
      },
      {
        repo: `${profile.github}/kubik`,
        date: "Dec 28",
        message: "feat(archil): add Archil provider across SDK, Convex, MCP, CLI, Worker and docs"
      },
      {
        repo: `${profile.github}/kubik`,
        date: "Dec 27",
        message: "feat(self-host): add Docker Compose stack, multi-stage Dockerfiles, bootstrap script and unlimited budget mode"
      }
    ]
  },
  "/contact": {
    email: profile.email,
    github: `https://github.com/${profile.github}`,
    linkedin: profile.linkedin,
    cv: `${siteUrl}/cv`,
    status: "Available for backend roles, contracts, and conversations."
  },
  "/messages": {
    method: "POST",
    status: "draft",
    accepted: { channel: "mail", address: profile.email },
    message: "Contact endpoint. The web console opens a prefilled email draft; this endpoint stores and sends nothing.",
    next: `Send the draft from your mail client, or email ${profile.email} directly.`
  }
};
