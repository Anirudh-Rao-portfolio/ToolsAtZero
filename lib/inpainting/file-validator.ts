export interface ValidationResult {
  valid: boolean;
  error?: string;
  format?: "png" | "jpeg" | "webp";
  dimensions?: { width: number; height: number };
  sizeBytes?: number;
}

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
const MAX_DIMENSION = 8192; // 8192px

export async function validateImageFile(file: File): Promise<ValidationResult> {
  if (!file) {
    return { valid: false, error: "No file provided." };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File is too large (${sizeMb} MB). Maximum supported size is 25 MB to prevent browser memory exhaustion.`,
    };
  }

  // 1. Read first 16 bytes for magic bytes inspection
  try {
    const slice = file.slice(0, 16);
    const buffer = await slice.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    const detectedFormat = detectFormatFromMagicBytes(bytes);
    if (!detectedFormat) {
      return {
        valid: false,
        error: "Unsupported file format. Please upload a valid PNG, JPEG, or WebP image.",
      };
    }

    // 2. Test actual decoding capability in browser
    if (typeof window !== "undefined") {
      const decoded = await testImageDecoding(file);
      if (!decoded.valid) {
        return decoded;
      }
      return {
        valid: true,
        format: detectedFormat,
        dimensions: decoded.dimensions,
        sizeBytes: file.size,
      };
    }

    return {
      valid: true,
      format: detectedFormat,
      sizeBytes: file.size,
    };
  } catch (err: unknown) {
    return {
      valid: false,
      error: `Failed to inspect image file: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

export function detectFormatFromMagicBytes(bytes: Uint8Array): "png" | "jpeg" | "webp" | null {
  if (bytes.length < 4) return null;

  // PNG: 89 50 4E 47 (0x89 'PNG')
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return "png";
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  // WebP: RIFF (bytes 0-3) + WEBP (bytes 8-11)
  if (bytes.length >= 12) {
    const isRiff =
      bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
    const isWebp =
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
    if (isRiff && isWebp) {
      return "webp";
    }
  }

  return null;
}

function testImageDecoding(file: File): Promise<ValidationResult> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;

      if (width === 0 || height === 0) {
        resolve({ valid: false, error: "Image file has invalid 0x0 dimensions." });
        return;
      }

      if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        resolve({
          valid: false,
          error: `Image dimensions (${width}x${height}) exceed the maximum allowable limit of ${MAX_DIMENSION}x${MAX_DIMENSION}px.`,
        });
        return;
      }

      resolve({
        valid: true,
        dimensions: { width, height },
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({
        valid: false,
        error: "Corrupted or unreadable image file. Browser failed to decode image pixels.",
      });
    };

    img.src = url;
  });
}
