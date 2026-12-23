export interface SignatureToneOptions {
  mode: "original" | "grayscale" | "bw";
  brightness: number; // -100 to 100
  contrast: number; // -100 to 100
  bwThreshold?: number; // 0 to 255, default 165
  transparentBackground?: boolean;
  backgroundColor?: string;
}

export function applyToneAndBackground(
  canvas: HTMLCanvasElement,
  options: SignatureToneOptions
): HTMLCanvasElement {
  const {
    mode,
    brightness,
    contrast,
    bwThreshold = 165,
    transparentBackground = false,
    backgroundColor = "#FFFFFF",
  } = options;

  if (
    mode === "original" &&
    brightness === 0 &&
    contrast === 0 &&
    !transparentBackground
  ) {
    return canvas;
  }

  const out = document.createElement("canvas");
  out.width = canvas.width;
  out.height = canvas.height;
  const ctx = out.getContext("2d", { willReadFrequently: true });
  if (!ctx) return canvas;

  if (!transparentBackground) {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, out.width, out.height);
  }
  ctx.drawImage(canvas, 0, 0);

  const imgData = ctx.getImageData(0, 0, out.width, out.height);
  const data = imgData.data;

  const contrastFactor =
    (259 * (contrast + 255)) / (255 * (259 - contrast));
  const brightOffset = (brightness / 100) * 255;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];
    const a = data[i + 3];

    if (a === 0) continue;

    // Brightness & Contrast
    r = Math.max(0, Math.min(255, contrastFactor * (r - 128) + 128 + brightOffset));
    g = Math.max(0, Math.min(255, contrastFactor * (g - 128) + 128 + brightOffset));
    b = Math.max(0, Math.min(255, contrastFactor * (b - 128) + 128 + brightOffset));

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    if (mode === "grayscale") {
      r = g = b = lum;
    } else if (mode === "bw") {
      const val = lum < bwThreshold ? 0 : 255;
      r = g = b = val;
    }

    if (transparentBackground && r >= 235 && g >= 235 && b >= 235) {
      data[i + 3] = 0;
    } else {
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return out;
}
