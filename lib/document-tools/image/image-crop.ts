import type { CropRect } from "../types";

export function clampCropRect(
  rect: CropRect,
  imgWidth: number,
  imgHeight: number
): CropRect {
  const x = Math.max(0, Math.min(Math.round(rect.x), imgWidth - 1));
  const y = Math.max(0, Math.min(Math.round(rect.y), imgHeight - 1));
  const width = Math.max(1, Math.min(Math.round(rect.width), imgWidth - x));
  const height = Math.max(1, Math.min(Math.round(rect.height), imgHeight - y));
  return { x, y, width, height };
}

export function computeAspectCrop(
  imgWidth: number,
  imgHeight: number,
  targetAspect: number,
  offsetXPercent = 0,
  offsetYPercent = 0
): CropRect {
  const imgAspect = imgWidth / imgHeight;
  let cropW: number;
  let cropH: number;

  if (imgAspect > targetAspect) {
    cropH = imgHeight;
    cropW = Math.round(cropH * targetAspect);
  } else {
    cropW = imgWidth;
    cropH = Math.round(cropW / targetAspect);
  }

  const maxOffsetX = Math.max(0, imgWidth - cropW);
  const maxOffsetY = Math.max(0, imgHeight - cropH);

  const x = Math.round((maxOffsetX / 2) * (1 + Math.max(-1, Math.min(1, offsetXPercent))));
  const y = Math.round((maxOffsetY / 2) * (1 + Math.max(-1, Math.min(1, offsetYPercent))));

  return clampCropRect({ x, y, width: cropW, height: cropH }, imgWidth, imgHeight);
}

/**
 * Detects the tight bounding box of non-white / non-transparent ink pixels
 * (e.g. handwritten signatures) with optional padding.
 */
export function detectContentBounds(
  bitmap: ImageBitmap,
  options: { whiteThreshold?: number; alphaThreshold?: number; padding?: number } = {}
): CropRect {
  const { whiteThreshold = 240, alphaThreshold = 15, padding = 12 } = options;

  // Scale down large images for fast scanning, then map back
  const maxScanDim = 1200;
  const scale = Math.min(1, maxScanDim / Math.max(bitmap.width, bitmap.height));
  const scanW = Math.max(1, Math.round(bitmap.width * scale));
  const scanH = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = scanW;
  canvas.height = scanH;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return { x: 0, y: 0, width: bitmap.width, height: bitmap.height };
  }

  ctx.drawImage(bitmap, 0, 0, scanW, scanH);
  const { data } = ctx.getImageData(0, 0, scanW, scanH);

  let minX = scanW;
  let minY = scanH;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < scanH; y++) {
    for (let x = 0; x < scanW; x++) {
      const idx = (y * scanW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      const isTransparent = a < alphaThreshold;
      const isWhite = r >= whiteThreshold && g >= whiteThreshold && b >= whiteThreshold;

      if (!isTransparent && !isWhite) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { x: 0, y: 0, width: bitmap.width, height: bitmap.height };
  }

  const origMinX = Math.floor(minX / scale) - padding;
  const origMinY = Math.floor(minY / scale) - padding;
  const origMaxX = Math.ceil((maxX + 1) / scale) + padding;
  const origMaxY = Math.ceil((maxY + 1) / scale) + padding;

  return clampCropRect(
    {
      x: origMinX,
      y: origMinY,
      width: origMaxX - origMinX,
      height: origMaxY - origMinY,
    },
    bitmap.width,
    bitmap.height
  );
}
