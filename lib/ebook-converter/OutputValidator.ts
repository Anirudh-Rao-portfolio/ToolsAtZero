import { unzipSync } from "fflate";
import type { OutputEbookFormat } from "./types";

export function validateGeneratedOutput(
  bytes: Uint8Array,
  format: OutputEbookFormat
): void {
  if (!bytes || bytes.length < 32) {
    throw new Error(`Generated ${format.toUpperCase()} output is empty or truncated.`);
  }

  if (format === "pdf") {
    const sig = String.fromCharCode(...bytes.slice(0, 5));
    if (sig !== "%PDF-") {
      throw new Error("Output validation failed: generated PDF is missing %PDF- header.");
    }
    return;
  }

  if (format === "epub") {
    const entries = unzipSync(bytes);
    if (!entries["mimetype"] || !entries["META-INF/container.xml"] || !entries["OEBPS/content.opf"]) {
      throw new Error("Output validation failed: generated EPUB is missing required OCF/OPF entries.");
    }
    const mime = new TextDecoder().decode(entries["mimetype"]).trim();
    if (mime !== "application/epub+zip") {
      throw new Error("Output validation failed: invalid EPUB mimetype entry.");
    }
    return;
  }

  if (format === "cbz") {
    const entries = unzipSync(bytes);
    const names = Object.keys(entries);
    if (names.length === 0) {
      throw new Error("Output validation failed: generated CBZ archive contains no pages.");
    }
    return;
  }

  if (format === "mobi") {
    if (bytes.length < 80) {
      throw new Error("Output validation failed: generated MOBI header is too short.");
    }
    const creator = String.fromCharCode(...bytes.slice(60, 68));
    if (creator !== "BOOKMOBI") {
      throw new Error("Output validation failed: invalid MOBI PalmDB creator signature.");
    }
    return;
  }

  if (format === "fb2") {
    const text = new TextDecoder().decode(bytes.slice(0, 512));
    if (!text.includes("<FictionBook")) {
      throw new Error("Output validation failed: generated FB2 is missing <FictionBook> root.");
    }
  }
}
