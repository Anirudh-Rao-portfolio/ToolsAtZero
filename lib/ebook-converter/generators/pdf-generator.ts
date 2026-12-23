import { PDFDocument, PageSizes, StandardFonts, rgb } from "pdf-lib";
import type { ConversionOptions, EbookDocument } from "../types";

function toWinAnsiSafe(str: string): string {
  // Replace common typographic chars & strip unsupported glyphs for StandardFonts WinAnsi
  return str
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, " ");
}

export async function generatePdfFromEbook(
  doc: EbookDocument,
  options: ConversionOptions = {}
): Promise<Uint8Array> {
  const { pageSize = "letter", fontSizePt = 11, onProgress } = options;
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(doc.metadata.title || "Converted eBook");
  pdfDoc.setAuthor(doc.metadata.author || "Unknown Author");

  if (doc.isImageBook && doc.images.length > 0) {
    for (let i = 0; i < doc.images.length; i++) {
      onProgress?.(
        40 + Math.round((i / doc.images.length) * 50),
        `Embedding page ${i + 1} of ${doc.images.length}...`
      );
      const img = doc.images[i];
      try {
        const embedded = img.mimeType.includes("png")
          ? await pdfDoc.embedPng(img.data)
          : await pdfDoc.embedJpg(img.data);
        const page = pdfDoc.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, {
          x: 0,
          y: 0,
          width: embedded.width,
          height: embedded.height,
        });
      } catch {
        // Fallback: skip unreadable WebP/corrupt comic image or notify
      }
    }

    if (pdfDoc.getPageCount() === 0) {
      throw new Error("Could not embed any JPG/PNG images into PDF.");
    }
    return pdfDoc.save();
  }

  const [pageW, pageH] = pageSize === "a4" ? PageSizes.A4 : PageSizes.Letter;
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const margin = 54;
  const maxWidth = pageW - margin * 2;
  const lineHeight = fontSizePt * 1.45;

  let page = pdfDoc.addPage([pageW, pageH]);
  let cursorY = pageH - margin;

  const ensureSpace = (needed: number) => {
    if (cursorY - needed < margin) {
      page = pdfDoc.addPage([pageW, pageH]);
      cursorY = pageH - margin;
    }
  };

  // Title header
  const safeTitle = toWinAnsiSafe(doc.metadata.title || "Converted eBook");
  page.drawText(safeTitle.slice(0, 70), {
    x: margin,
    y: cursorY,
    size: 18,
    font: boldFont,
    color: rgb(0, 0, 0),
  });
  cursorY -= 26;

  if (doc.metadata.author) {
    page.drawText(toWinAnsiSafe(`By ${doc.metadata.author}`).slice(0, 80), {
      x: margin,
      y: cursorY,
      size: 11,
      font,
      color: rgb(0.35, 0.35, 0.35),
    });
    cursorY -= 28;
  }

  for (let cIdx = 0; cIdx < doc.chapters.length; cIdx++) {
    onProgress?.(
      40 + Math.round((cIdx / Math.max(1, doc.chapters.length)) * 50),
      `Paginating chapter ${cIdx + 1} of ${doc.chapters.length}...`
    );
    const ch = doc.chapters[cIdx];
    ensureSpace(36);

    const chapHeading = toWinAnsiSafe(ch.title || `Chapter ${cIdx + 1}`);
    page.drawText(chapHeading.slice(0, 75), {
      x: margin,
      y: cursorY,
      size: 14,
      font: boldFont,
      color: rgb(0, 0, 0),
    });
    cursorY -= 22;

    const paragraphs = toWinAnsiSafe(ch.text)
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    for (const para of paragraphs) {
      const words = para.split(/\s+/);
      let line = "";

      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(test, fontSizePt) > maxWidth && line) {
          ensureSpace(lineHeight);
          page.drawText(line, { x: margin, y: cursorY, size: fontSizePt, font, color: rgb(0.1, 0.1, 0.1) });
          cursorY -= lineHeight;
          line = word;
        } else {
          line = test;
        }
      }
      if (line) {
        ensureSpace(lineHeight);
        page.drawText(line, { x: margin, y: cursorY, size: fontSizePt, font, color: rgb(0.1, 0.1, 0.1) });
        cursorY -= lineHeight;
      }
      cursorY -= 6;
    }

    cursorY -= 12;
  }

  return pdfDoc.save();
}
