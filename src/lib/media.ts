const VIDEO_ID = /^[\w-]{11}$/;

/** The video ID in a YouTube address, or null for any other link. */
export function youtubeId(href: string): string | null {
  if (!URL.canParse(href)) return null;
  const { hostname, pathname, searchParams } = new URL(href);
  const host = hostname.replace(/^(www|m)\./, "");
  const [, first, second] = pathname.split("/");

  let id: string | null = null;
  if (host === "youtu.be") id = first;
  else if (host === "youtube.com" && first === "watch") id = searchParams.get("v");
  else if (host === "youtube.com" && ["shorts", "embed", "live"].includes(first)) id = second;
  return id && VIDEO_ID.test(id) ? id : null;
}

export function isVideoFile(src: string): boolean {
  return /\.(mp4|webm)$/i.test(src);
}
