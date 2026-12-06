export interface ApiRoute {
  path: string;
  method: "GET" | "POST";
  desc: string;
}

export const ROUTES: ApiRoute[] = [
  { path: "/", method: "GET", desc: "service root and engineer record" },
  { path: "/about", method: "GET", desc: "background and focus areas" },
  { path: "/architecture", method: "GET", desc: "request lifecycle and system layout" },
  { path: "/projects", method: "GET", desc: "seven shipped engineering tools" },
  { path: "/stack", method: "GET", desc: "languages, databases, platforms" },
  { path: "/experience", method: "GET", desc: "roles and production history" },
  { path: "/github", method: "GET", desc: "repository metrics and commits" },
  { path: "/contact", method: "GET", desc: "communication channels" },
  { path: "/messages", method: "POST", desc: "send a message payload" },
];

export const API_DATA: Record<string, unknown> = {
  "/": {
    service: "bayue.my.id",
    version: "v2.2.0",
    status: "healthy",
    engineer: {
      name: "Bayu Erich",
      role: "Backend Engineer",
      location: "Jakarta, Indonesia",
      headline: "Building reliable APIs and backend systems.",
      intro: "I build APIs, write SQL, and deploy services on Linux.",
      available_for: [
        "backend engineering roles",
        "freelance projects",
        "technical conversations"
      ]
    },
    endpoints: [
      "/about",
      "/architecture",
      "/projects",
      "/stack",
      "/experience",
      "/github",
      "/contact",
      "/messages"
    ]
  },
  "/about": {
    heading: "Backend engineer focused on runtime reliability.",
    lines: [
      "Production service maintenance.",
      "Database tuning and API design."
    ],
    bio: "Backend engineer based in Jakarta, Indonesia. I maintain core production APIs, review pull requests, deploy Linux servers, and build developer utilities. Most of my work centers on TypeScript, Go, and PostgreSQL.",
    focus: [
      "REST API design",
      "Query optimization",
      "Linux server deployment"
    ],
    cv: "https://bayue.my.id/cv"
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
    total: 7,
    data: [
      {
        name: "macro",
        category: "platform",
        description: "Load-testing platform that turns a plain-language traffic description into a safe, measured capacity report with k6 sandboxes.",
        tags: ["TypeScript", "Bun", "k6", "gVisor"],
        url: "https://macro.my.id"
      },
      {
        name: "gitSdm",
        category: "web app",
        description: "Interactive visualizer for repository structure, dependencies, and file connections.",
        tags: ["React", "Vite", "Bun", "AI"],
        url: "https://gsdm.site"
      },
      {
        name: "pia-scrap",
        category: "tool",
        stars: 16,
        description: "Python scraper that extracts web novel chapters into clean EPUB files.",
        tags: ["Python", "Beautiful Soup", "EPUB"],
        url: "https://github.com/mbayue/pia-scrap"
      },
      {
        name: "waka-pi",
        category: "tool",
        description: "WakaTime plugin for the Pi and Oh-My-Pi coding agents, reporting coding activity automatically.",
        tags: ["TypeScript", "WakaTime", "Pi"],
        url: "https://github.com/mbayue/waka-pi"
      },
      {
        name: "sketchbook_",
        category: "web app",
        description: "Single-page art gallery showcasing sketches and finished illustrations.",
        tags: ["React", "Vite", "Tailwind CSS"],
        url: "https://sketch.my.id"
      },
      {
        name: "novelpia-reader",
        category: "desktop app",
        description: "Desktop reader and offline downloader for Novelpia with background batch exports.",
        tags: ["Rust", "Tauri", "React"],
        url: "https://github.com/mbayue/novelpia-reader"
      },
      {
        name: "pixeldrain-bypasser",
        category: "tool",
        description: "Batch downloader script with resumable file downloads and status checks.",
        tags: ["PowerShell", "aria2c"],
        url: "https://github.com/mbayue/pixeldrain-bypasser"
      }
    ]
  },
  "/stack": {
    backend: {
      summary: "Server logic and service design.",
      items: ["Node.js", "TypeScript", "Go", "Python", "NestJS", "REST APIs"]
    },
    databases: {
      summary: "Relational, document, and cache storage.",
      items: ["PostgreSQL", "MongoDB", "MySQL", "Redis"]
    },
    cloud_operations: {
      summary: "Deployment, containers, and maintenance.",
      items: ["AWS", "GCP", "Docker", "CI/CD", "Server Maintenance"]
    },
    foundations: [
      {
        school: "Arkademy",
        program: "Full Stack Mobile Developer Bootcamp",
        year: "2021"
      },
      {
        school: "SMK Negeri 1 Tuban",
        program: "Computer Systems Networking and Telecommunications",
        period: "2015 - 2018"
      }
    ]
  },
  "/experience": {
    data: [
      {
        company: "Yue Shop",
        role: "Owner",
        period: "Jan 2025 - Mar 2026",
        location: "Tuban, East Java",
        highlights: [
          "Operated an online store for digital game top-ups and app purchases.",
          "Handled vendor accounts, user support, and order processing."
        ]
      },
      {
        company: "Orderfaz",
        role: "Software Engineer",
        period: "Mar 2022 - May 2024",
        location: "Bandung",
        highlights: [
          "Led backend engineering team across core checkout and integration services.",
          "Reviewed pull requests and enforced API standards across services.",
          "Deployed and maintained backend production instances.",
          "Fixed bugs and built features for Orderfaz and partner platforms like Apikurir."
        ]
      },
      {
        company: "Nashta Global Utama",
        role: "Backend Developer",
        period: "Jun 2021 - Dec 2021",
        location: "Jakarta",
        highlights: [
          "Maintained and patched the 2nd generation SINSW government platform.",
          "Contributed backend modules for PJKEK and SINAS NK economic trade systems."
        ]
      }
    ]
  },
  "/github": {
    public_repositories: 46,
    original_projects: 30,
    repository_stars: 22,
    followers: 36,
    languages: {
      JavaScript: 60,
      TypeScript: 30,
      Python: 5,
      Rust: 2,
      CSS: 1,
      HTML: 0.7
    },
    note: "Public GitHub repositories count.",
    recent_activity: [
      {
        repo: "mbayue/macro",
        date: "Dec 5",
        message: "fix(discover): reject executable URL schemes case-insensitively"
      },
      {
        repo: "mbayue/macro",
        date: "Dec 5",
        message: "test(approve): apply mutation substitutions globally"
      },
      {
        repo: "mbayue/macro",
        date: "Dec 5",
        message: "test(compare): strip display formatting globally"
      },
      {
        repo: "mbayue/macro",
        date: "Dec 5",
        message: "chore(deps): bump nats.go and fiberprometheus"
      }
    ]
  },
  "/contact": {
    email: "bayu.erich@gmail.com",
    github: "https://github.com/mbayue",
    linkedin: "https://www.linkedin.com/in/bayuerich/",
    cv: "https://bayue.my.id/cv",
    status: "Available for backend roles, contracts, and conversations."
  },
  "/messages": {
    method: "POST",
    status: "draft",
    accepted: { channel: "mail", address: "bayu.erich@gmail.com" },
    message: "Contact endpoint. The web console opens a prefilled email draft; this endpoint stores and sends nothing.",
    next: "Send the draft from your mail client, or email bayu.erich@gmail.com directly."
  }
};
