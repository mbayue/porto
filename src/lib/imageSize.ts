import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Width and height read from a WebP or PNG header, or null for anything else. */
export function readImageSize(bytes: Buffer): { width: number; height: number } | null {
  if (bytes.length >= 24 && bytes.readUInt32BE(0) === 0x89504e47) {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  if (
    bytes.length >= 30 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = bytes.toString("ascii", 12, 16);
    if (chunk === "VP8X") {
      return { width: 1 + bytes.readUIntLE(24, 3), height: 1 + bytes.readUIntLE(27, 3) };
    }
    if (chunk === "VP8L") {
      const bits = bytes.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (chunk === "VP8 ") {
      return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
    }
  }
  return null;
}

/** The size of an image in `public/`, given its site path such as `/blog/post/shot.webp`. */
export function publicImageSize(src: string): { width: number; height: number } | null {
  if (!src.startsWith("/") || src.includes("..")) return null;
  const file = join(process.cwd(), "public", src);
  return existsSync(file) ? readImageSize(readFileSync(file)) : null;
}

/** The captions file stored next to a video, such as `demo.vtt` for `demo.mp4`. */
export function captionsFor(src: string): string | null {
  if (!src.startsWith("/") || src.includes("..")) return null;
  const vtt = src.replace(/\.[^./]+$/, ".vtt");
  return existsSync(join(process.cwd(), "public", vtt)) ? vtt : null;
}
