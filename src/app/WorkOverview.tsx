import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { profile } from "@/data/profile";
import type { PostSummary } from "@/lib/blog";
import type { CvProject } from "@/lib/github";
import { PostMeta } from "./blog/PostMeta";

const FEATURED = 3;
const sectionClass = "py-10 sm:py-14 border-t border-[#181818]";
const headingClass = "text-xl sm:text-2xl font-medium tracking-tight";
const moreClass =
  "inline-flex items-center gap-1.5 text-[13px] text-[#b8b8b8] underline underline-offset-4 hover:text-white";

/** "★ 17 · ", read by screen readers as "17 GitHub stars". */
function Stars({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <>
      <span aria-hidden="true">★ {count} · </span>
      <span className="sr-only">{count} GitHub stars, </span>
    </>
  );
}

function ProjectCard({ project }: { project: CvProject }) {
  return (
    <li className="flex flex-col p-5 border border-[#222222] bg-[#0a0a0a]">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-semibold text-white">
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
          >
            <span translate="no">{project.name}</span>
            <ExternalLink className="w-3 h-3 text-[#8a8a8a]" aria-hidden="true" />
          </a>
        </h3>
        <span className="text-[11px] text-[#a0a0a0] whitespace-nowrap">
          <Stars count={project.stars} />
          {project.category}
        </span>
      </div>
      <p className="mt-2 text-[13px] text-[#b0b0b0] leading-relaxed">{project.description}</p>
      <p className="mt-auto pt-4 text-[11px] text-[#a0a0a0]">{project.tags.join(" · ")}</p>
      {project.post && (
        <Link href={`/blog/${project.post}`} className={`mt-3 ${moreClass}`}>
          <span>How I built it</span>
          <ArrowRight className="w-3 h-3" aria-hidden="true" />
        </Link>
      )}
    </li>
  );
}

/** Projects, experience and recent writing in readable form, above the API console. */
export default function WorkOverview({
  projects,
  posts,
}: {
  projects: CvProject[];
  posts: PostSummary[];
}) {
  return (
    <>
      <section id="projects" aria-labelledby="projects-heading" className={sectionClass}>
        <h2 id="projects-heading" className={headingClass}>
          Projects
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {projects.slice(0, FEATURED).map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </ul>
        <ul className="mt-6 border-t border-[#1c1c1c]">
          {projects.slice(FEATURED).map((project) => (
            <li
              key={project.name}
              className="grid gap-x-6 gap-y-1 py-3 border-b border-[#1c1c1c] text-[13px] md:grid-cols-[220px_minmax(0,1fr)_auto]"
            >
              <h3 className="font-semibold text-white">
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline underline-offset-4"
                  translate="no"
                >
                  {project.name}
                </a>
              </h3>
              <p className="text-[#b0b0b0] leading-relaxed">{project.description}</p>
              <span className="text-[11px] leading-5 text-[#a0a0a0]">
                <Stars count={project.stars} />
                {project.category}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section id="experience" aria-labelledby="experience-heading" className={sectionClass}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="experience-heading" className={headingClass}>
            Experience
          </h2>
          <Link href="/cv" className={moreClass}>
            Full CV
          </Link>
        </div>
        <ol className="mt-6 space-y-8">
          {profile.experience.map((job) => (
            <li key={job.company} className="grid gap-x-6 gap-y-2 md:grid-cols-[220px_minmax(0,1fr)]">
              <p className="text-[13px] leading-6 text-[#a0a0a0]">{job.period}</p>
              <div>
                <h3 className="font-semibold text-white">
                  {job.role}, {job.company}
                </h3>
                <ul className="mt-2 space-y-1 list-[square] pl-4 text-[13px] text-[#b0b0b0] leading-relaxed marker:text-[#666666]">
                  {job.responsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {posts.length > 0 && (
        <section id="writing" aria-labelledby="writing-heading" className={sectionClass}>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="writing-heading" className={headingClass}>
              Latest posts
            </h2>
            <Link href="/blog" className={moreClass}>
              All posts
            </Link>
          </div>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {posts.slice(0, 2).map((post) => (
              <li key={post.slug} className="p-5 border border-[#222222] bg-[#0a0a0a]">
                <h3 className="font-semibold leading-snug text-white">
                  <Link href={`/blog/${post.slug}`} className="hover:underline underline-offset-4">
                    {post.title}
                  </Link>
                </h3>
                <p className="mt-2 mb-4 text-[13px] text-[#b0b0b0] leading-relaxed">{post.description}</p>
                <PostMeta post={post} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
