/** Canonical public origin for metadata, sitemap, robots, and copyable API URLs. */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://bayue.my.id"
).replace(/\/+$/, "");

/** Public API/site version, rendered by the console and the API root. */
export const siteVersion = "v2.2.0";

/** Brand name used in headers and metadata. */
export const siteName = "bayue.my.id";
