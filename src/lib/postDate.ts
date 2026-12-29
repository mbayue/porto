/** A post's YYYY-MM-DD date for display, such as "Dec 28, 2026". Safe to use in client components. */
export function formatPostDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
