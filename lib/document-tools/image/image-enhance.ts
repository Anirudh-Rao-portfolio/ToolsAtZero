export interface PhotoEnhanceOptions {
  brightness: number; // -100..100
  contrast: number; // -100..100
  saturation: number; // -100..100
  exposure: number; // -100..100
  sharpness: number; // 0..100
}

export function enhancePhotoToCanvas(
  bitmap: ImageBitmap,
  opts: PhotoEnhanceOptions
): HTMLCanvasElement {
  const { brightness, contrast, saturation, exposure, sharpness } = opts;

  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Failed to acquire 2D canvas context.");

  // Combine brightness + exposure into CSS filter where supported, then sharpen
  const bPct = Math.max(20, 100 + brightness + exposure * 0.6);
  const cPct = Math.max(20, 100 + contrast);
  const sPct = Math.max(0, 100 + saturation);

  ctx.filter = `brightness(${bPct}%) contrast(${cPct}%) saturate(${sPct}%)`;
  ctx.drawImage(bitmap, 0, 0);
  ctx.filter = "none";

  if (sharpness > 0) {
    applySharpen(ctx, canvas.width, canvas.height, sharpness / 100);
  }

  return canvas;
}

function applySharpen(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  amount: number
): void {
  const src = ctx.getImageData(0, 0, w, h);
  const dst = ctx.createImageData(w, h);
  const s = src.data;
  const d = dst.data;
  const mix = Math.min(1, Math.max(0, amount)) * 0.65;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        d[idx] = s[idx];
        d[idx + 1] = s[idx + 1];
        d[idx + 2] = s[idx + 2];
        d[idx + 3] = s[idx + 3];
        continue;
      }

      const up = ((y - 1) * w + x) * 4;
      const dn = ((y + 1) * w + x) * 4;
      const lf = (y * w + (x - 1)) * 4;
      const rt = (y * w + (x + 1)) * 4;

      for (let c = 0; c < 3; c++) {
        const sharp = 5 * s[idx + c] - s[up + c] - s[dn + c] - s[lf + c] - s[rt + c];
        const blended = s[idx + c] * (1 - mix) + sharp * mix;
        d[idx + c] = Math.max(0, Math.min(255, Math.round(blended)));
      }
      d[idx + 3] = s[idx + 3];
    }
  }

  ctx.putImageData(dst, 0, 0);
}
