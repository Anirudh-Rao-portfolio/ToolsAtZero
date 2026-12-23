import type { CompressionResult, OutputFormat } from "../types";
import { injectDpiMetadata } from "./image-export";

function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: OutputFormat,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas encoding failed."));
      },
      format,
      quality
    );
  });
}

export interface CompressOptions {
  format: OutputFormat;
  targetMaxKB?: number;
  initialQuality?: number; // 0.1 - 1.0
  dpi?: number;
  originalSizeBytes: number;
}

/**
 * Compresses a rendered canvas toward an optional targetMaxKB using
 * binary search over encoder quality without altering image dimensions.
 */
export async function compressCanvasToTarget(
  canvas: HTMLCanvasElement,
  options: CompressOptions
): Promise<CompressionResult> {
  const {
    format,
    targetMaxKB,
    initialQuality = 0.92,
    dpi,
    originalSizeBytes,
  } = options;

  const targetBytes = targetMaxKB ? targetMaxKB * 1024 : undefined;

  // PNG is lossless; quality parameter is ignored by browsers
  if (format === "image/png" || !targetBytes) {
    let blob = await canvasToBlob(canvas, format, initialQuality);
    if (dpi) {
      blob = await injectDpiMetadata(blob, dpi);
    }
    const ratio =
      originalSizeBytes > 0
        ? Math.round((1 - blob.size / originalSizeBytes) * 100)
        : 0;
    const targetMet = targetBytes ? blob.size <= targetBytes : true;
    const warning =
      targetBytes && !targetMet
        ? `PNG output is ${(blob.size / 1024).toFixed(1)} KB, which exceeds the ${targetMaxKB} KB target. Switch to JPEG or reduce dimensions for smaller files.`
        : undefined;

    return {
      blob,
      url: URL.createObjectURL(blob),
      sizeBytes: blob.size,
      width: canvas.width,
      height: canvas.height,
      quality: format === "image/png" ? 1 : initialQuality,
      compressionRatio: ratio,
      targetMet,
      warning,
    };
  }

  // First try initialQuality
  let bestBlob = await canvasToBlob(canvas, format, initialQuality);
  if (dpi) bestBlob = await injectDpiMetadata(bestBlob, dpi);
  let bestQuality = initialQuality;

  if (bestBlob.size > targetBytes) {
    let low = 0.1;
    let high = initialQuality;
    let foundValid = false;

    for (let i = 0; i < 8; i++) {
      const mid = Number(((low + high) / 2).toFixed(3));
      let candidate = await canvasToBlob(canvas, format, mid);
      if (dpi) candidate = await injectDpiMetadata(candidate, dpi);

      if (candidate.size <= targetBytes) {
        bestBlob = candidate;
        bestQuality = mid;
        foundValid = true;
        low = mid;
      } else {
        high = mid;
      }
    }

    if (!foundValid) {
      let minBlob = await canvasToBlob(canvas, format, 0.1);
      if (dpi) minBlob = await injectDpiMetadata(minBlob, dpi);
      bestBlob = minBlob;
      bestQuality = 0.1;
    }
  }

  const ratio =
    originalSizeBytes > 0
      ? Math.round((1 - bestBlob.size / originalSizeBytes) * 100)
      : 0;
  const targetMet = bestBlob.size <= targetBytes;

  let warning: string | undefined;
  if (!targetMet) {
    warning = `Smallest achievable output at current dimensions is ${(bestBlob.size / 1024).toFixed(1)} KB (target: ${targetMaxKB} KB). Reduce pixel dimensions to lower file size further.`;
  } else if (bestQuality < 0.35) {
    warning = `Heavy compression applied (${Math.round(bestQuality * 100)}% quality) to meet the ${targetMaxKB} KB target. Inspect preview for artifacts.`;
  }

  return {
    blob: bestBlob,
    url: URL.createObjectURL(bestBlob),
    sizeBytes: bestBlob.size,
    width: canvas.width,
    height: canvas.height,
    quality: bestQuality,
    compressionRatio: ratio,
    targetMet,
    warning,
  };
}
