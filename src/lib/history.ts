// Next.js keeps its router data in `history.state`. Passing `null` to
// pushState or replaceState wipes it, and Back to that entry then changes the
// address without redrawing the page. These helpers keep the current state.

/** Replaces the current address, unless it is already `url`. */
export function replaceUrl(url: string | URL): void {
  const next = new URL(url, window.location.href);
  if (next.href === window.location.href) return;
  window.history.replaceState(window.history.state, "", next);
}

/** Adds a history entry for `url`, such as a new `#/route` hash. */
export function pushUrl(url: string | URL): void {
  window.history.pushState(window.history.state, "", new URL(url, window.location.href));
}
