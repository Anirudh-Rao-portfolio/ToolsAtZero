import { unzipSync } from "fflate";
import type { EbookChapter, EbookDocument, EbookImage, EbookMetadata } from "../types";

const MAX_DECOMPRESSED_BYTES = 250 * 1024 * 1024;

function resolveRelPath(baseDir: string, rel: string): string {
  const cleanRel = rel.split("#")[0].split("?")[0];
  if (cleanRel.startsWith("/")) return cleanRel.slice(1);
  const parts = (baseDir ? baseDir.split("/") : []).concat(cleanRel.split("/"));
  const resolved: string[] = [];
  for (const p of parts) {
    if (!p || p === ".") continue;
    if (p === "..") resolved.pop();
    else resolved.push(p);
  }
  return resolved.join("/");
}

function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/(p|div|h[1-6]|li|br|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function parseEpubBuffer(buffer: ArrayBuffer): EbookDocument {
  let totalBytes = 0;
  const entries = unzipSync(new Uint8Array(buffer), {
    filter: (file) => {
      if (file.name.includes("..")) return false;
      totalBytes += file.originalSize || 0;
      if (totalBytes > MAX_DECOMPRESSED_BYTES) {
        throw new Error("EPUB archive exceeds 250 MB decompressed safety limit.");
      }
      return true;
    },
  });

  const decoder = new TextDecoder("utf-8", { fatal: false });
  const containerBytes = entries["META-INF/container.xml"];
  if (!containerBytes) {
    throw new Error("Corrupted EPUB: missing META-INF/container.xml.");
  }

  const parser = new DOMParser();
  const containerDoc = parser.parseFromString(decoder.decode(containerBytes), "application/xml");
  const rootfileEl = containerDoc.querySelector("rootfile");
  const opfPath = rootfileEl?.getAttribute("full-path") || "OEBPS/content.opf";
  const opfBytes = entries[opfPath];
  if (!opfBytes) {
    throw new Error(`Corrupted EPUB: OPF package not found at ${opfPath}.`);
  }

  const opfDoc = parser.parseFromString(decoder.decode(opfBytes), "application/xml");
  const opfDir = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/")) : "";

  const getMeta = (tag: string): string => {
    const el =
      opfDoc.getElementsByTagName(`dc:${tag}`)[0] ||
      opfDoc.getElementsByTagName(tag)[0];
    return (el?.textContent || "").trim();
  };

  const metadata: EbookMetadata = {
    title: getMeta("title") || "Untitled eBook",
    author: getMeta("creator") || "Unknown Author",
    language: getMeta("language") || "en",
    publisher: getMeta("publisher") || undefined,
    description: getMeta("description") || undefined,
    identifier: getMeta("identifier") || undefined,
  };

  const manifestMap = new Map<string, { href: string; mediaType: string }>();
  const images: EbookImage[] = [];

  Array.from(opfDoc.getElementsByTagName("item")).forEach((item) => {
    const id = item.getAttribute("id") || "";
    const href = item.getAttribute("href") || "";
    const mediaType = item.getAttribute("media-type") || "";
    if (!id || !href) return;
    const fullHref = resolveRelPath(opfDir, decodeURIComponent(href));
    manifestMap.set(id, { href: fullHref, mediaType });

    if (mediaType.startsWith("image/") && entries[fullHref]) {
      images.push({
        id,
        href: fullHref,
        mimeType: mediaType,
        data: entries[fullHref],
      });
    }
  });

  const chapters: EbookChapter[] = [];
  const itemrefs = Array.from(opfDoc.getElementsByTagName("itemref"));

  itemrefs.forEach((ref, idx) => {
    const idref = ref.getAttribute("idref") || "";
    const item = manifestMap.get(idref);
    if (!item) return;
    const rawBytes = entries[item.href];
    if (!rawBytes) return;

    const rawHtml = decoder.decode(rawBytes);
    const htmlDoc = parser.parseFromString(rawHtml, "text/html");
    const heading =
      htmlDoc.querySelector("h1, h2, h3, title")?.textContent?.trim() ||
      `Chapter ${idx + 1}`;
    const bodyHtml = htmlDoc.body?.innerHTML || rawHtml;
    const text = stripHtmlToText(bodyHtml);

    if (text.length > 0 || bodyHtml.includes("<img")) {
      chapters.push({
        id: `chap_${idx + 1}`,
        title: heading.slice(0, 120),
        html: bodyHtml,
        text,
      });
    }
  });

  if (chapters.length === 0 && images.length === 0) {
    throw new Error("EPUB contains no readable chapters or images.");
  }

  return {
    sourceFormat: "epub",
    metadata,
    chapters,
    images,
    isImageBook: chapters.length <= 2 && images.length > 4,
  };
}
