import type { EbookChapter, EbookDocument, EbookImage, EbookMetadata } from "../types";

export function parseFb2Buffer(buffer: ArrayBuffer): EbookDocument {
  const xmlText = new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(buffer));
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, "application/xml");

  if (!doc.querySelector("FictionBook")) {
    throw new Error("Invalid FB2 file: missing <FictionBook> root.");
  }

  const title =
    doc.querySelector("title-info > book-title")?.textContent?.trim() || "Untitled FB2";
  const firstName =
    doc.querySelector("title-info > author > first-name")?.textContent?.trim() || "";
  const lastName =
    doc.querySelector("title-info > author > last-name")?.textContent?.trim() || "";
  const author = [firstName, lastName].filter(Boolean).join(" ") || "Unknown Author";
  const language = doc.querySelector("title-info > lang")?.textContent?.trim() || "en";

  const metadata: EbookMetadata = { title, author, language };

  // Extract base64 binaries
  const images: EbookImage[] = [];
  Array.from(doc.querySelectorAll("binary")).forEach((bin, idx) => {
    const id = bin.getAttribute("id") || `img_${idx + 1}`;
    const mime = bin.getAttribute("content-type") || "image/jpeg";
    const b64 = (bin.textContent || "").replace(/\s+/g, "");
    if (b64) {
      try {
        const raw = atob(b64);
        const bytes = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
        images.push({ id, href: id, mimeType: mime, data: bytes });
      } catch {
        // skip malformed binary
      }
    }
  });

  const chapters: EbookChapter[] = [];
  const sections = Array.from(doc.querySelectorAll("body > section"));
  const targetNodes = sections.length > 0 ? sections : Array.from(doc.querySelectorAll("body"));

  targetNodes.forEach((sec, idx) => {
    const secTitle =
      sec.querySelector(":scope > title")?.textContent?.replace(/\s+/g, " ").trim() ||
      `Chapter ${idx + 1}`;
    const paras = Array.from(sec.querySelectorAll("p"))
      .map((p) => (p.textContent || "").trim())
      .filter(Boolean);
    const text = paras.join("\n\n");
    const html = `<h1>${secTitle}</h1>\n` + paras.map((p) => `<p>${p}</p>`).join("\n");

    if (text.length > 0) {
      chapters.push({
        id: `fb2_sec_${idx + 1}`,
        title: secTitle,
        html,
        text,
      });
    }
  });

  if (chapters.length === 0) {
    throw new Error("FB2 file contains no readable text sections.");
  }

  return {
    sourceFormat: "fb2",
    metadata,
    chapters,
    images,
  };
}
