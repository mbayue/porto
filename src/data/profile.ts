export const profile = {
  name: "M Bayu Erich D",
  shortName: "Bayu Erich",
  role: "Backend Engineer",
  location: "Jakarta, Indonesia",
  address: {
    locality: "Jakarta",
    region: "DKI Jakarta",
    country: "ID",
  },
  email: "contact@bayue.my.id",
  linkedin: "https://www.linkedin.com/in/bayuerich/",
  github: "mbayue",
  slug: "bayu-erich",
  tagline: "Backend engineer focused on APIs, database optimization, and server reliability.",
  summary:
    "Backend engineer based in Jakarta, Indonesia. I build REST APIs, tune database queries, deploy Linux servers, and write developer utilities in TypeScript, Go, and PostgreSQL. Previously led backend engineering at Orderfaz.",
  headline: "Building reliable APIs and backend systems.",
  headlineAccent: "backend systems.",
  intro: "I build APIs, write SQL, and deploy services on Linux.",
  availableFor: [
    "backend engineering roles",
    "freelance projects",
    "technical conversations",
  ],
  focus: ["REST API design", "Query optimization", "Linux server deployment"],
  skills: {
    backend: [
      "Node.js",
      "Bun",
      "TypeScript",
      "Go",
      "Python",
      "Java",
      "Rust",
      "NestJS",
      "Spring Boot",
      "REST APIs",
    ],
    databases: ["PostgreSQL", "MongoDB", "MySQL", "SQLite", "Redis"],
    cloud_operations: [
      "AWS",
      "GCP",
      "Cloudflare",
      "Firebase",
      "Docker",
      "CI/CD",
      "Server Maintenance",
    ],
  },
  languages: [
    { name: "Bahasa Indonesia", level: "Native" },
    { name: "Bahasa Jawa", level: "Fluent" },
    { name: "English", level: "Working" },
  ],
  education: [
    {
      institution: "Arkademy",
      degree: "Full Stack Mobile Developer Bootcamp",
      year: "2021",
    },
    {
      institution: "SMK Negeri 1 Tuban",
      degree: "Computer Systems Networking and Telecommunications",
      year: "2015 - 2018",
    },
  ],
  experience: [
    {
      company: "Yue Shop",
      location: "Tuban, East Java",
      role: "Owner",
      period: "Jan 2025 - Mar 2026",
      responsibilities: [
        "Operated an online digital storefront for game top-ups and digital products.",
        "Handled vendor procurement, customer support, and order fulfillment.",
      ],
    },
    {
      company: "Orderfaz",
      location: "Bandung",
      role: "Software Engineer",
      period: "Mar 2022 - May 2024",
      responsibilities: [
        "Led backend team building core checkout and payment webhook services.",
        "Reviewed pull requests and enforced architecture guidelines.",
        "Deployed and maintained production Linux instances on AWS.",
        "Fixed production bugs and maintained integrations for Orderfaz and Apikurir.",
      ],
    },
    {
      company: "Nashta Global Utama",
      location: "Jakarta",
      role: "Backend Developer",
      period: "Jun 2021 - Dec 2021",
      responsibilities: [
        "Maintained and patched the 2nd generation SINSW national logistics platform.",
        "Built backend modules for PJKEK and SINAS NK economic trade applications.",
      ],
    },
  ],
  projects: [
    {
      name: "kubik",
      category: "platform",
      description:
        "Sandbox router that runs commands and long-lived sessions across cloud sandbox providers, choosing by speed, cost, or failover.",
      tags: ["TypeScript", "Bun", "Convex", "React"],
      url: "https://kubik.my.id",
    },
    {
      name: "macro",
      category: "platform",
      description:
        "Load-testing platform that turns a plain-language traffic description into a safe, measured capacity report with k6 sandboxes.",
      tags: ["TypeScript", "Bun", "k6", "gVisor"],
      url: "https://macro.my.id",
      post: "how-i-built-macro",
    },
    {
      name: "gitg",
      category: "web app",
      description:
        "Interactive dependency graphs for GitHub repositories, with change-impact tracing and answers grounded in stored facts. Successor to gitSdm.",
      tags: ["TypeScript", "Bun", "Elysia", "PostgreSQL"],
      url: "https://gitg.xyz",
    },
    {
      name: "pia-scrap",
      category: "tool",
      stars: 17,
      description:
        "Python scraper that extracts web novel chapters into clean EPUB files.",
      tags: ["Python", "Beautiful Soup", "EPUB"],
      url: "https://github.com/mbayue/pia-scrap",
    },
    {
      name: "waka-pi",
      category: "tool",
      stars: 4,
      description:
        "WakaTime plugin for the Pi and Oh-My-Pi coding agents, reporting coding activity automatically.",
      tags: ["TypeScript", "WakaTime", "Pi"],
      url: "https://github.com/mbayue/waka-pi",
    },
    {
      name: "sketchbook_",
      category: "web app",
      description:
        "Single-page art gallery showcasing sketches and finished illustrations.",
      tags: ["React", "Vite", "Tailwind CSS"],
      url: "https://sketch.my.id",
    },
    {
      name: "novelpia-reader",
      category: "desktop app",
      description:
        "Desktop reader and offline downloader for Novelpia with background batch exports.",
      tags: ["Rust", "Tauri", "React"],
      url: "https://github.com/mbayue/novelpia-reader",
    },
    {
      name: "pixeldrain-bypasser",
      category: "tool",
      description:
        "Batch downloader script with resumable file downloads and status checks.",
      tags: ["PowerShell", "aria2c"],
      url: "https://github.com/mbayue/pixeldrain-bypasser",
    },
  ],
};
