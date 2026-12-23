import { PDFDocument, PageSizes, rgb } from "pdf-lib";

export type PaperSizeKey = "a4" | "letter" | "4x6";
export type PageOrientation = "portrait" | "landscape";

function getPageDimensionsPt(
  paper: PaperSizeKey,
  orientation: PageOrientation
): [number, number] {
  let w: number;
  let h: number;
  if (paper === "letter") {
    [w, h] = PageSizes.Letter;
  } else if (paper === "4x6") {
    w = 4 * 72;
    h = 6 * 72;
  } else {
    [w, h] = PageSizes.A4;
  }
  return orientation === "landscape" ? [Math.max(w, h), Math.min(w, h)] : [Math.min(w, h), Math.max(w, h)];
}

export interface PrintSheetPdfOptions {
  photoBytes: Uint8Array;
  photoMime: "image/jpeg" | "image/png";
  photoWidthMm: number;
  photoHeightMm: number;
  copies: number;
  spacingMm: number;
  paperSize: PaperSizeKey;
  orientation?: PageOrientation;
  marginMm?: number;
}

const MM_TO_PT = 72 / 25.4;

export async function generatePrintSheetPdf(
  opts: PrintSheetPdfOptions
): Promise<Uint8Array> {
  const {
    photoBytes,
    photoMime,
    photoWidthMm,
    photoHeightMm,
    copies,
    spacingMm,
    paperSize,
    orientation = "portrait",
    marginMm = 10,
  } = opts;

  const pdfDoc = await PDFDocument.create();
  const embedded =
    photoMime === "image/png"
      ? await pdfDoc.embedPng(photoBytes)
      : await pdfDoc.embedJpg(photoBytes);

  const [pageW, pageH] = getPageDimensionsPt(paperSize, orientation);
  const marginPt = marginMm * MM_TO_PT;
  const gapPt = spacingMm * MM_TO_PT;
  const itemW = photoWidthMm * MM_TO_PT;
  const itemH = photoHeightMm * MM_TO_PT;

  const usableW = pageW - marginPt * 2;
  const usableH = pageH - marginPt * 2;
  const cols = Math.max(1, Math.floor((usableW + gapPt) / (itemW + gapPt)));
  const rows = Math.max(1, Math.floor((usableH + gapPt) / (itemH + gapPt)));
  const perPage = cols * rows;

  const totalCopies = Math.max(1, Math.min(200, copies));
  let remaining = totalCopies;

  while (remaining > 0) {
    const page = pdfDoc.addPage([pageW, pageH]);
    const countThisPage = Math.min(remaining, perPage);

    for (let i = 0; i < countThisPage; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = marginPt + col * (itemW + gapPt);
      const y = pageH - marginPt - (row + 1) * itemH - row * gapPt;

      page.drawImage(embedded, { x, y, width: itemW, height: itemH });
      page.drawRectangle({
        x,
        y,
        width: itemW,
        height: itemH,
        borderWidth: 0.4,
        borderColor: rgb(0.75, 0.75, 0.75),
      });
    }

    remaining -= countThisPage;
  }

  return pdfDoc.save();
}

export interface MultiImagePdfItem {
  bytes: Uint8Array;
  mime: "image/jpeg" | "image/png";
  label?: string;
}

export interface MultiImagePdfOptions {
  items: MultiImagePdfItem[];
  paperSize: "a4" | "letter" | "fit";
  orientation: PageOrientation;
  marginMm: number;
  mode: "one-per-page" | "grid";
  columns?: number;
  spacingMm?: number;
  showNumbers?: boolean;
}

export async function generateMultiImagePdf(
  opts: MultiImagePdfOptions
): Promise<Uint8Array> {
  const {
    items,
    paperSize,
    orientation,
    marginMm,
    mode,
    columns = 2,
    spacingMm = 6,
    showNumbers = false,
  } = opts;

  const pdfDoc = await PDFDocument.create();

  if (mode === "one-per-page") {
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const img =
        item.mime === "image/png"
          ? await pdfDoc.embedPng(item.bytes)
          : await pdfDoc.embedJpg(item.bytes);

      if (paperSize === "fit") {
        const page = pdfDoc.addPage([img.width, img.height]);
        page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
      } else {
        const [pageW, pageH] = getPageDimensionsPt(paperSize, orientation);
        const page = pdfDoc.addPage([pageW, pageH]);
        const marginPt = marginMm * MM_TO_PT;
        const maxW = Math.max(10, pageW - marginPt * 2);
        const maxH = Math.max(10, pageH - marginPt * 2 - (showNumbers ? 16 : 0));
        const scale = Math.min(maxW / img.width, maxH / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        const x = (pageW - dw) / 2;
        const y = (pageH - dh) / 2;
        page.drawImage(img, { x, y, width: dw, height: dh });
        if (showNumbers) {
          page.drawText(`${i + 1}`, {
            x: marginPt,
            y: marginPt / 2,
            size: 10,
            color: rgb(0.2, 0.2, 0.2),
          });
        }
      }
    }
    return pdfDoc.save();
  }

  // Grid mode (A4 or Letter)
  const effectivePaper = paperSize === "fit" ? "a4" : paperSize;
  const [pageW, pageH] = getPageDimensionsPt(effectivePaper, orientation);
  const marginPt = marginMm * MM_TO_PT;
  const gapPt = spacingMm * MM_TO_PT;
  const cols = Math.max(1, columns);
  const usableW = Math.max(20, pageW - marginPt * 2);
  const usableH = Math.max(20, pageH - marginPt * 2);
  const cellW = (usableW - gapPt * (cols - 1)) / cols;
  const rows = Math.max(1, Math.floor((usableH + gapPt) / (cellW + gapPt)));
  const perPage = cols * rows;
  const cellH = (usableH - gapPt * (rows - 1)) / rows;

  for (let start = 0; start < items.length; start += perPage) {
    const page = pdfDoc.addPage([pageW, pageH]);
    const slice = items.slice(start, start + perPage);

    for (let i = 0; i < slice.length; i++) {
      const item = slice[i];
      const img =
        item.mime === "image/png"
          ? await pdfDoc.embedPng(item.bytes)
          : await pdfDoc.embedJpg(item.bytes);

      const col = i % cols;
      const row = Math.floor(i / cols);
      const cellX = marginPt + col * (cellW + gapPt);
      const cellY = pageH - marginPt - (row + 1) * cellH - row * gapPt;

      const labelOffset = showNumbers ? 12 : 0;
      const scale = Math.min(cellW / img.width, (cellH - labelOffset) / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const x = cellX + (cellW - dw) / 2;
      const y = cellY + labelOffset + (cellH - labelOffset - dh) / 2;

      page.drawImage(img, { x, y, width: dw, height: dh });
      if (showNumbers) {
        page.drawText(`${start + i + 1}`, {
          x: cellX + cellW / 2 - 4,
          y: cellY + 2,
          size: 9,
          color: rgb(0.2, 0.2, 0.2),
        });
      }
    }
  }

  return pdfDoc.save();
}
