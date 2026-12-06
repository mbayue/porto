/** Canonical public origin for metadata, sitemap, robots, and copyable API URLs. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://bayue.my.id"
).replace(/\/+$/, "");
