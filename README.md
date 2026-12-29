# bayue.my.id

Personal portfolio and public API for Bayu Erich. Works in the browser or via curl.

Live at [bayue.my.id](https://bayue.my.id).

## Endpoints

Every route returns JSON when requested through `/api` or inspectable through the web UI.

| Endpoint | Description |
| --- | --- |
| `/api` | Root status and available routes |
| `/api/about` | Background, education, and current focus |
| `/api/architecture` | System design, data flow, and runtime stack |
| `/api/projects` | Production apps and open-source tools with links and metrics |
| `/api/experience` | Work history and engineering roles |
| `/api/stack` | Languages, runtimes, frameworks, and tools |
| `/api/blog` | Blog posts, newest first (`/api/blog/<slug>` returns one post's Markdown) |
| `/api/github` | Public GitHub push events with commit messages |
| `/api/contact` | Email, LinkedIn, GitHub, and CV links |
| `POST /api/messages` | Message draft descriptor (the web UI opens a prefilled email) |

Query directly:

```bash
# Service status
curl -s https://bayue.my.id/api

# Projects list
curl -s https://bayue.my.id/api/projects

# Live commit feed
curl -s https://bayue.my.id/api/github
```

## Pages

- `/` Web console with live route switching, JSON tree inspection, and formatted card views.
- `/blog` Technical write-ups, with an RSS feed at `/rss.xml`.
- `/cv` Printable CV with GitHub figures refreshed hourly, clean type, compact toggle, and custom print styles (`Ctrl+P`).

## Tech Stack

- **Framework:** Next.js 16 (App Router, standalone output)
- **Frontend:** React 19, Tailwind CSS v4, Lucide icons
- **Language:** TypeScript 5
- **Package Manager:** Bun
- **Container:** Docker (`oven/bun:1-alpine` build, `node:22-alpine` run)

## Project Structure

```text
porto/
├── content/blog/           # Blog posts as Markdown files
├── public/                 # Static assets
├── src/
│   ├── app/
│   │   ├── api/            # Route handlers for /api and /api/[...route]
│   │   ├── blog/           # Blog index and post pages
│   │   ├── cv/             # Printable resume page
│   │   ├── globals.css     # Tailwind v4 imports and print overrides
│   │   ├── layout.tsx      # Root layout, metadata, fonts
│   │   ├── ApiConsole.tsx  # API console web interface
│   │   └── page.tsx        # Homepage
│   ├── data/
│   │   ├── apiData.ts      # Endpoint content and responses
│   │   └── profile.ts      # Core bio and social links
│   └── lib/
│       ├── blog.ts         # Reads and checks blog posts
│       └── github.ts       # GitHub API client with commit resolution
├── Dockerfile              # Multi-stage production container
├── next.config.ts          # Standalone build settings
├── package.json
└── bun.lock
```

## Local Setup

### Requirements

- Bun 1.2+

### Run Locally

```bash
# Install dependencies
bun install --frozen-lockfile

# Optional: Add GitHub token for higher API rate limits
echo "GITHUB_PAT=your_token_here" > .env.local

# Start dev server
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Check and Build

```bash
bun run lint
bun run test
bun run build
```

## Write a Blog Post

Add a Markdown file to `content/blog/`. Its name becomes the address, so `my-post.md` is served at `/blog/my-post`.

```markdown
---
title: My post
description: One sentence for the blog list, search results and link previews.
date: 2026-12-31
tags: [typescript, postgres]
---

Post text in Markdown. Start headings at `##`.
```

Images, links, tables, code blocks and video all work:

```markdown
![What the image shows](/blog/my-post/image.webp)

![What the video shows](/blog/my-post/demo.mp4)

![What the YouTube video shows](https://youtu.be/VIDEO_ID)
```

Put image and video files in `public/blog/my-post/`; files on other sites are blocked by the security policy. WebP and PNG images get their width and height from the file, so the page doesn't jump while they load. For captions, add a WebVTT file with the same name next to the video, such as `demo.vtt` for `demo.mp4`.

A YouTube address written as an image becomes a player, and its alt text names the player for screen readers. A bare YouTube address on its own line also becomes a player, without a name. Upload longer videos to YouTube to keep the repository small.

If the post was published somewhere else first, add `canonical: https://...` so search engines treat that copy as the original.

## Docker

Build the image:

```bash
docker build -t porto .
```

Run the container:

```bash
docker run -d --name porto -p 3000:3000 porto
```

Test the running instance:

```bash
curl http://localhost:3000/api
```

## License

MIT
