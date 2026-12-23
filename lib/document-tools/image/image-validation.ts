const MAX_FILE_SIZE_BYTES = 30 * 1024 * 1024; // 30 MB
const MAX_DIMENSION_PX = 12000;
const MAX_PIXELS_DESKTOP = 100_000_000; // 100 MP
const MAX_PIXELS_MOBILE = 36_000_000; // 36 MP (~144 MB RGBA) to protect mobile tab RAM

export interface ValidationResult {
  valid: boolean;
  detectedMime?: string;
  error?: string;
}

export function detectImageSignature(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  // GIF: GIF87a or GIF89a
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return "image/gif";
  }

  // BMP: BM
  if (bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return "image/bmp";
  }

  return null;
}

export async function validateImageFile(
  file: File,
  allowedMimes: string[] = ["image/jpeg", "image/png", "image/webp"]
): Promise<ValidationResult> {
  if (!file) {
    return { valid: false, error: "No file selected." };
  }

  if (file.size === 0) {
    return { valid: false, error: "The selected file is empty (0 bytes)." };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File exceeds the 30 MB safety limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    };
  }

  try {
    const headerBuffer = await file.slice(0, 16).arrayBuffer();
    const bytes = new Uint8Array(headerBuffer);
    const detectedMime = detectImageSignature(bytes);

    if (!detectedMime) {
      return {
        valid: false,
        error: "Unsupported or malformed image file. Please upload a valid JPG, PNG, or WebP image.",
      };
    }

    if (!allowedMimes.includes(detectedMime)) {
      return {
        valid: false,
        error: `Detected ${detectedMime.replace("image/", "").toUpperCase()}, which is not supported for this tool. Allowed: ${allowedMimes
          .map((m) => m.replace("image/", "").toUpperCase())
          .join(", ")}.`,
      };
    }

    return { valid: true, detectedMime };
  } catch {
    return { valid: false, error: "Unable to read file header." };
  }
}

export function validateImageDimensions(width: number, height: number): ValidationResult {
  if (width <= 0 || height <= 0) {
    return { valid: false, error: "Image has invalid dimensions (0 px)." };
  }
  if (width > MAX_DIMENSION_PX || height > MAX_DIMENSION_PX) {
    return {
      valid: false,
      error: `Image dimensions (${width}×${height}) exceed the ${MAX_DIMENSION_PX}px safety limit.`,
    };
  }
  const isMobile =
    typeof navigator !== "undefined" && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const maxPixels = isMobile ? MAX_PIXELS_MOBILE : MAX_PIXELS_DESKTOP;
  if (width * height > maxPixels) {
    return {
      valid: false,
      error: `Image exceeds ${Math.round(maxPixels / 1_000_000)} megapixels and cannot be safely processed in ${isMobile ? "mobile " : ""}browser memory.`,
    };
  }
  return { valid: true };
}
