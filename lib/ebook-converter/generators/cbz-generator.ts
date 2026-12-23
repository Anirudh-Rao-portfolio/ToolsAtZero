import { zipSync, type Zippable } from "fflate";
import type { EbookDocument } from "../types";

export function generateCbzBytes(doc: EbookDocument): Uint8Array {
  if (!doc.images || doc.images.length === 0) {
    throw new Error("No images available to package into a CBZ archive.");
  }

  const files: Zippable = {};
  doc.images.forEach((img, idx) => {
    const num = String(idx + 1).padStart(4, "0");
    const ext = img.mimeType.includes("png")
      ? "png"
      : img.mimeType.includes("webp")
        ? "webp"
        : "jpg";
    files[`page_${num}.${ext}`] = [img.data, { level: 0 }];
  });

  return zipSync(files);
}
