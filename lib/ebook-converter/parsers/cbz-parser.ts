import { unzipSync } from "fflate";
import type { EbookDocument, EbookImage } from "../types";

const MAX_CBZ_ENTRIES = 500;
const MAX_CBZ_BYTES = 250 * 1024 * 1024;

export function parseCbzBuffer(buffer: ArrayBuffer, filename: string): EbookDocument {
  let entryCount = 0;
  let totalBytes = 0;

  const entries = unzipSync(new Uint8Array(buffer), {
    filter: (file) => {
      if (file.name.includes("..") || file.name.startsWith("/") || file.name.startsWith("\\")) {
        return false;
      }
      entryCount++;
      if (entryCount > MAX_CBZ_ENTRIES) {
        throw new Error(`CBZ exceeds ${MAX_CBZ_ENTRIES} archive entries safety limit.`);
      }
      totalBytes += file.originalSize || 0;
      if (totalBytes > MAX_CBZ_BYTES) {
        throw new Error("CBZ exceeds 250 MB decompressed safety limit.");
      }
      return /\.(jpe?g|png|webp)$/i.test(file.name) && !file.name.startsWith("__MACOSX");
    },
  });

  const sortedNames = Object.keys(entries).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
  );

  if (sortedNames.length === 0) {
    throw new Error("CBZ archive contains no valid JPG, PNG, or WebP comic pages.");
  }

  const images: EbookImage[] = sortedNames.map((name, idx) => {
    const ext = name.split(".").pop()?.toLowerCase() || "jpg";
    const mimeType =
      ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
    return {
      id: `page_${idx + 1}`,
      href: name,
      mimeType,
      data: entries[name],
    };
  });

  return {
    sourceFormat: "cbz",
    metadata: {
      title: filename.replace(/\.cbz$/i, "") || "Comic Book",
      author: "Unknown Creator",
      language: "en",
    },
    chapters: [],
    images,
    isImageBook: true,
  };
}
