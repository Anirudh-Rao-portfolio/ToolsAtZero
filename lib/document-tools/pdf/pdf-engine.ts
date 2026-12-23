import { PDFDocument, degrees } from "pdf-lib";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, PageBreak } from "docx";
import { loadPdfJs } from "@/lib/pdf-parser";

const MAX_PDF_BYTES = 100 * 1024 * 1024; // 100 MB

export async function validatePdfFile(file: File): Promise<ArrayBuffer> {
  if (!file) throw new Error("No PDF file selected.");
  if (file.size === 0) throw new Error("The selected PDF file is empty.");
  if (file.size > MAX_PDF_BYTES) {
    throw new Error(`PDF exceeds the 100 MB browser safety limit.`);
  }

  const buffer = await file.arrayBuffer();
  const header = String.fromCharCode(...new Uint8Array(buffer.slice(0, 5)));
  if (header !== "%PDF-") {
    throw new Error("Invalid file: missing %PDF- signature.");
  }
  return buffer;
}

export async function renderPdfThumbnails(
  buffer: ArrayBuffer,
  options: { scale?: number; maxPages?: number; onProgress?: (done: number, total: number) => void } = {}
): Promise<{ pageCount: number; thumbnails: { pageNumber: number; dataUrl: string; width: number; height: number }[] }> {
  const { scale = 0.45, maxPages = 100, onProgress } = options;
  const pdfjsLib = await loadPdfJs();
  if (!pdfjsLib) throw new Error("PDF.js could not be loaded.");

  const pdf = await pdfjsLib.getDocument({ data: buffer.slice(0) }).promise;
  const total = Math.min(pdf.numPages, maxPages);
  const thumbnails: { pageNumber: number; dataUrl: string; width: number; height: number }[] = [];

  for (let i = 1; i <= total; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext("2d");
    if (ctx) {
      await page.render({ canvasContext: ctx, viewport }).promise;
      thumbnails.push({
        pageNumber: i,
        dataUrl: canvas.toDataURL("image/jpeg", 0.78),
        width: canvas.width,
        height: canvas.height,
      });
    }
    onProgress?.(i, total);
  }

  return { pageCount: pdf.numPages, thumbnails };
}

export async function rotatePdfBytes(
  buffer: ArrayBuffer,
  rotationsByPageIndex: Record<number, number>
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(buffer, { updateMetadata: false });
  const pages = pdfDoc.getPages();

  pages.forEach((page, idx) => {
    const delta = rotationsByPageIndex[idx] || 0;
    if (delta !== 0) {
      const current = page.getRotation().angle;
      const next = (((current + delta) % 360) + 360) % 360;
      page.setRotation(degrees(next));
    }
  });

  return pdfDoc.save();
}

export interface ExtractedPdfPage {
  pageNumber: number;
  paragraphs: string[];
  charCount: number;
  usedOcr: boolean;
}

export async function extractPdfToDocx(
  buffer: ArrayBuffer,
  options: {
    useOcrIfScanned?: boolean;
    ocrLanguage?: string;
    onProgress?: (pct: number, status: string) => void;
  } = {}
): Promise<{
  docxBlob: Blob;
  pages: ExtractedPdfPage[];
  isLikelyScanned: boolean;
  totalChars: number;
}> {
  const { useOcrIfScanned = false, ocrLanguage = "eng", onProgress } = options;
  const pdfjsLib = await loadPdfJs();
  if (!pdfjsLib) throw new Error("PDF.js could not be loaded.");

  onProgress?.(5, "Loading PDF document...");
  const pdf = await pdfjsLib.getDocument({ data: buffer.slice(0) }).promise;
  const numPages: number = pdf.numPages;

  const pages: ExtractedPdfPage[] = [];
  let totalChars = 0;

  for (let i = 1; i <= numPages; i++) {
    onProgress?.(5 + Math.round((i / numPages) * 45), `Extracting text from page ${i} of ${numPages}...`);
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();

    // Group items into lines by Y coordinate
    const linesMap = new Map<number, { x: number; str: string }[]>();
    for (const item of textContent.items as Array<{ str?: string; transform?: number[] }>) {
      const str = (item.str || "").trim();
      if (!str) continue;
      const y = item.transform ? Math.round(item.transform[5] / 4) * 4 : 0;
      const x = item.transform ? item.transform[4] : 0;
      if (!linesMap.has(y)) linesMap.set(y, []);
      linesMap.get(y)!.push({ x, str });
    }

    const sortedYs = Array.from(linesMap.keys()).sort((a, b) => b - a);
    const lines = sortedYs.map((y) =>
      linesMap
        .get(y)!
        .sort((a, b) => a.x - b.x)
        .map((c) => c.str)
        .join(" ")
        .trim()
    );

    const paragraphs = lines.filter((l) => l.length > 0);
    const charCount = paragraphs.join(" ").length;
    totalChars += charCount;

    pages.push({
      pageNumber: i,
      paragraphs,
      charCount,
      usedOcr: false,
    });
  }

  const isLikelyScanned = totalChars < numPages * 25;

  if (isLikelyScanned && useOcrIfScanned) {
    onProgress?.(52, `Loading OCR engine (${ocrLanguage})...`);
    const { createWorker } = await import("tesseract.js");
    const worker = await createWorker(ocrLanguage);
    try {
      for (let i = 1; i <= numPages; i++) {
        onProgress?.(
          55 + Math.round((i / numPages) * 35),
          `Running OCR on page ${i} of ${numPages}...`
        );
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.8 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext("2d");
        if (ctx) {
          await page.render({ canvasContext: ctx, viewport }).promise;
          const {
            data: { text },
          } = await worker.recognize(canvas);
          const ocrParagraphs = text
            .split(/\r?\n+/)
            .map((l) => l.trim())
            .filter(Boolean);
          pages[i - 1] = {
            pageNumber: i,
            paragraphs: ocrParagraphs,
            charCount: ocrParagraphs.join(" ").length,
            usedOcr: true,
          };
          totalChars += pages[i - 1].charCount;
        }
      }
    } finally {
      await worker.terminate();
    }
  }

  onProgress?.(92, "Building editable DOCX document...");

  const docChildren: Paragraph[] = [];
  pages.forEach((p, idx) => {
    docChildren.push(
      new Paragraph({
        text: `Page ${p.pageNumber}`,
        heading: HeadingLevel.HEADING_2,
      })
    );

    if (p.paragraphs.length === 0) {
      docChildren.push(
        new Paragraph({
          children: [
            new TextRun({
              text: "[No extractable text on this page — enable OCR if this is a scanned page.]",
              italics: true,
            }),
          ],
        })
      );
    } else {
      p.paragraphs.forEach((para) => {
        docChildren.push(new Paragraph({ text: para }));
      });
    }

    if (idx < pages.length - 1) {
      docChildren.push(new Paragraph({ children: [new PageBreak()] }));
    }
  });

  const doc = new Document({
    sections: [{ children: docChildren }],
  });

  const docxBlob = await Packer.toBlob(doc);
  if (!docxBlob || docxBlob.size < 500) {
    throw new Error("Generated DOCX file failed validation.");
  }

  onProgress?.(100, "DOCX ready");
  return { docxBlob, pages, isLikelyScanned, totalChars };
}
