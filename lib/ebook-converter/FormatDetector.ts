import { unzipSync } from "fflate";
import type { InputEbookFormat } from "./types";

const MAX_INPUT_BYTES = 120 * 1024 * 1024; // 120 MB safety guard

export interface DetectedFormat {
  format: InputEbookFormat;
  label: string;
  mimeType: string;
}

export async function detectEbookFormat(file: File): Promise<DetectedFormat> {
  if (!file) throw new Error("No file selected.");
  if (file.size === 0) throw new Error("The selected file is empty (0 bytes).");
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("File exceeds the 120 MB browser memory safety limit.");
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  const headBuf = await file.slice(0, 4096).arrayBuffer();
  const bytes = new Uint8Array(headBuf);

  // 1. PDF: %PDF-
  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return { format: "pdf", label: "PDF Document", mimeType: "application/pdf" };
  }

  // 2. ZIP-based: EPUB or CBZ (PK\x03\x04)
  if (
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04
  ) {
    if (ext === "cbz") {
      return { format: "cbz", label: "Comic Book ZIP (CBZ)", mimeType: "application/vnd.comicbook+zip" };
    }
    if (ext === "epub") {
      return { format: "epub", label: "EPUB eBook", mimeType: "application/epub+zip" };
    }
    // Peek archive entries to distinguish EPUB vs CBZ
    try {
      const full = new Uint8Array(await file.arrayBuffer());
      const entries = unzipSync(full, {
        filter: (f) => f.name === "mimetype" || f.name === "META-INF/container.xml",
      });
      if (entries["mimetype"] || entries["META-INF/container.xml"]) {
        return { format: "epub", label: "EPUB eBook", mimeType: "application/epub+zip" };
      }
      return { format: "cbz", label: "Comic Book ZIP (CBZ)", mimeType: "application/vnd.comicbook+zip" };
    } catch {
      throw new Error("Corrupted ZIP archive: unable to read EPUB or CBZ structure.");
    }
  }

  // 3. PalmDB / Mobipocket / Kindle (BOOKMOBI or TEXtREAd at offset 60)
  if (bytes.length >= 68) {
    const typeCreator = String.fromCharCode(...bytes.slice(60, 68));
    if (typeCreator === "BOOKMOBI" || typeCreator === "TEXtREAd") {
      if (ext === "azw3") {
        return { format: "azw3", label: "Kindle KF8 (AZW3)", mimeType: "application/vnd.amazon.ebook" };
      }
      if (ext === "azw") {
        return { format: "azw", label: "Kindle (AZW)", mimeType: "application/vnd.amazon.ebook" };
      }
      return { format: "mobi", label: "Mobipocket (MOBI)", mimeType: "application/x-mobipocket-ebook" };
    }
  }

  // 4. FictionBook XML (FB2)
  const headText = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
  if (headText.includes("<FictionBook") || ext === "fb2") {
    if (!headText.includes("<FictionBook")) {
      throw new Error("Invalid FB2 file: missing <FictionBook> root element.");
    }
    return { format: "fb2", label: "FictionBook (FB2)", mimeType: "application/x-fictionbook+xml" };
  }

  throw new Error(
    `Unsupported or unrecognized eBook format (${file.name}). Supported inputs: EPUB, MOBI, AZW, AZW3, FB2, CBZ, PDF.`
  );
}
