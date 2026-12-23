import { loadPdfJs } from "@/lib/pdf-parser";
import type { EbookChapter, EbookDocument, EbookImage, OutputEbookFormat } from "../types";

export async function parsePdfForEbook(
  file: File,
  targetOutput: OutputEbookFormat,
  onProgress?: (pct: number, msg: string) => void
): Promise<EbookDocument> {
  const buffer = await file.arrayBuffer();
  const pdfjsLib = await loadPdfJs();
  if (!pdfjsLib) throw new Error("PDF.js could not be loaded.");

  onProgress?.(10, "Loading PDF document...");
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const numPages: number = pdf.numPages;

  if (targetOutput === "cbz") {
    const images: EbookImage[] = [];
    for (let i = 1; i <= numPages; i++) {
      onProgress?.(15 + Math.round((i / numPages) * 70), `Rendering PDF page ${i} of ${numPages}...`);
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1.5 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        await page.render({ canvasContext: ctx, viewport }).promise;
        const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.88));
        if (blob) {
          images.push({
            id: `pdf_page_${i}`,
            href: `page_${i}.jpg`,
            mimeType: "image/jpeg",
            data: new Uint8Array(await blob.arrayBuffer()),
          });
        }
      }
    }

    return {
      sourceFormat: "pdf",
      metadata: {
        title: file.name.replace(/\.pdf$/i, "") || "PDF Book",
        author: "Unknown Author",
        language: "en",
      },
      chapters: [],
      images,
      isImageBook: true,
    };
  }

  const chapters: EbookChapter[] = [];
  for (let i = 1; i <= numPages; i++) {
    onProgress?.(15 + Math.round((i / numPages) * 65), `Extracting page ${i} of ${numPages}...`);
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = (content.items as Array<{ str?: string }>)
      .map((it) => it.str || "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    if (text.length > 0) {
      chapters.push({
        id: `pdf_p_${i}`,
        title: `Page ${i}`,
        html: `<h2>Page ${i}</h2><p>${text.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>`,
        text,
      });
    }
  }

  if (chapters.length === 0) {
    throw new Error(
      "No selectable text found in PDF (it may be a scanned image PDF). Try converting PDF to CBZ or use PDF to Word with OCR."
    );
  }

  return {
    sourceFormat: "pdf",
    metadata: {
      title: file.name.replace(/\.pdf$/i, "") || "PDF Document",
      author: "Unknown Author",
      language: "en",
    },
    chapters,
    images: [],
  };
}
