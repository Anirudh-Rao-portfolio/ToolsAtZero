import type { CropRect } from "../types";

export interface RenderOptions {
  targetWidth: number;
  targetHeight: number;
  crop?: CropRect;
  backgroundColor?: string | null; // null = transparent
  fit?: "stretch" | "contain";
}

export function renderToCanvas(
  source: ImageBitmap | HTMLCanvasElement,
  options: RenderOptions
): HTMLCanvasElement {
  const {
    targetWidth,
    targetHeight,
    crop,
    backgroundColor = "#FFFFFF",
    fit = "stretch",
  } = options;

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(targetWidth));
  canvas.height = Math.max(1, Math.round(targetHeight));

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Failed to acquire 2D canvas context.");

  if (backgroundColor !== null) {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  const sx = crop ? crop.x : 0;
  const sy = crop ? crop.y : 0;
  const sw = crop ? crop.width : source.width;
  const sh = crop ? crop.height : source.height;

  if (fit === "contain") {
    const scale = Math.min(canvas.width / sw, canvas.height / sh);
    const dw = Math.round(sw * scale);
    const dh = Math.round(sh * scale);
    const dx = Math.round((canvas.width - dw) / 2);
    const dy = Math.round((canvas.height - dh) / 2);
    ctx.drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh);
  } else {
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  }

  return canvas;
}
