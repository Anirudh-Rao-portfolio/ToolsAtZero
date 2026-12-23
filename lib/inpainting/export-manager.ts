export interface ExportOptions {
  format: "png" | "jpeg";
  quality?: number; // 0.1 to 1.0 (for JPEG)
  filename?: string;
}

const EXPORT_ALLOWANCE_STORAGE_KEY = "taz_watermark_free_exports_count";

/**
 * Tracks completed successful exports in browser session storage
 * for future monetization allowance rules (without blocking the user in this MVP).
 */
export function getSuccessfulExportCount(): number {
  if (typeof window === "undefined" || !window.sessionStorage) return 0;
  try {
    const raw = sessionStorage.getItem(EXPORT_ALLOWANCE_STORAGE_KEY);
    return raw ? parseInt(raw, 10) || 0 : 0;
  } catch {
    return 0;
  }
}

export function recordSuccessfulExport(): number {
  if (typeof window === "undefined" || !window.sessionStorage) return 1;
  try {
    const current = getSuccessfulExportCount();
    const next = current + 1;
    sessionStorage.setItem(EXPORT_ALLOWANCE_STORAGE_KEY, String(next));
    return next;
  } catch {
    return 1;
  }
}

/**
 * Exports an ImageData canvas buffer to PNG or JPEG at full original resolution.
 * Preserves alpha for PNG; applies selected quality for JPEG.
 */
export async function exportEditedImage(
  imageData: ImageData,
  options: ExportOptions
): Promise<{ success: boolean; blob?: Blob; filename?: string; error?: string }> {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = imageData.width;
    canvas.height = imageData.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Unable to create canvas 2D rendering context for export.");
    }

    if (options.format === "jpeg") {
      // JPEG does not support transparency; composite over solid white background
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    ctx.putImageData(imageData, 0, 0);

    const mimeType = options.format === "png" ? "image/png" : "image/jpeg";
    const quality = options.format === "jpeg" ? (options.quality ?? 0.92) : undefined;

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), mimeType, quality);
    });

    if (!blob) {
      throw new Error("Failed to encode canvas into image blob.");
    }

    const defaultName = `watermark-removed-toolsatzero.${options.format === "png" ? "png" : "jpg"}`;
    const filename = options.filename || defaultName;

    // Trigger local download
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up memory
    setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 1500);

    // Record completed export count for monetization allowance preparation
    recordSuccessfulExport();

    return {
      success: true,
      blob,
      filename,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
