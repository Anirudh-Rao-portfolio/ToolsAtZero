import QRCode from "qrcode";
import { PDFDocument, PageSizes } from "pdf-lib";
import { triggerBlobDownload } from "../image/image-export";
import { canvasToEncodedBlob } from "../image/image-transform";

export function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 6
): number {
  const words = text.split(/\s+/);
  let line = "";
  let curY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
      lineCount++;
      if (lineCount >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

export async function generateQrCanvas(
  text: string,
  options: {
    size?: number;
    darkColor?: string;
    lightColor?: string;
    errorCorrectionLevel?: "L" | "M" | "Q" | "H";
  } = {}
): Promise<HTMLCanvasElement> {
  const {
    size = 360,
    darkColor = "#000000",
    lightColor = "#FFFFFF",
    errorCorrectionLevel = "M",
  } = options;
  const canvas = document.createElement("canvas");
  await QRCode.toCanvas(canvas, text || "https://toolsatzero.com", {
    width: size,
    margin: 2,
    errorCorrectionLevel,
    color: { dark: darkColor, light: lightColor },
  });
  return canvas;
}

export async function generateQrSvgString(
  text: string,
  options: {
    darkColor?: string;
    lightColor?: string;
    errorCorrectionLevel?: "L" | "M" | "Q" | "H";
  } = {}
): Promise<string> {
  const {
    darkColor = "#000000",
    lightColor = "#FFFFFF",
    errorCorrectionLevel = "M",
  } = options;
  return QRCode.toString(text || "https://toolsatzero.com", {
    type: "svg",
    margin: 2,
    errorCorrectionLevel,
    color: { dark: darkColor, light: lightColor },
  });
}

export async function downloadCanvasImage(
  canvas: HTMLCanvasElement,
  format: "image/png" | "image/jpeg",
  filename: string
): Promise<void> {
  const blob = await canvasToEncodedBlob(canvas, format, 0.94);
  triggerBlobDownload(blob, filename);
}

export async function downloadCanvasesAsPdf(
  canvases: HTMLCanvasElement[],
  filename: string,
  pageMode: "a4" | "letter" | "fit" = "a4"
): Promise<void> {
  const pdfDoc = await PDFDocument.create();

  for (const canvas of canvases) {
    const jpgBlob = await canvasToEncodedBlob(canvas, "image/jpeg", 0.93);
    const bytes = new Uint8Array(await jpgBlob.arrayBuffer());
    const img = await pdfDoc.embedJpg(bytes);

    if (pageMode === "fit") {
      const page = pdfDoc.addPage([img.width, img.height]);
      page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
    } else {
      const [pw, ph] = pageMode === "letter" ? PageSizes.Letter : PageSizes.A4;
      const page = pdfDoc.addPage([pw, ph]);
      const margin = 20;
      const scale = Math.min((pw - margin * 2) / img.width, (ph - margin * 2) / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      page.drawImage(img, {
        x: (pw - dw) / 2,
        y: (ph - dh) / 2,
        width: dw,
        height: dh,
      });
    }
  }

  const pdfBytes = await pdfDoc.save();
  triggerBlobDownload(
    new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" }),
    filename
  );
}
