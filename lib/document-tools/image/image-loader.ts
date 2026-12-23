import type { LoadedImage } from "../types";
import { validateImageDimensions, validateImageFile } from "./image-validation";

export async function loadImageFile(
  file: File,
  allowedMimes: string[] = ["image/jpeg", "image/png", "image/webp"]
): Promise<LoadedImage> {
  const validation = await validateImageFile(file, allowedMimes);
  if (!validation.valid) {
    throw new Error(validation.error || "Invalid image file.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Could not decode image. The file may be corrupted.");
  }

  const dimValidation = validateImageDimensions(bitmap.width, bitmap.height);
  if (!dimValidation.valid) {
    bitmap.close();
    throw new Error(dimValidation.error || "Image dimensions out of bounds.");
  }

  const previewUrl = URL.createObjectURL(file);

  return {
    file,
    name: file.name,
    originalSize: file.size,
    mimeType: validation.detectedMime || file.type || "image/jpeg",
    width: bitmap.width,
    height: bitmap.height,
    bitmap,
    previewUrl,
  };
}

export function releaseLoadedImage(img: LoadedImage | null | undefined): void {
  if (!img) return;
  try {
    URL.revokeObjectURL(img.previewUrl);
  } catch {
    // ignore
  }
  try {
    img.bitmap.close();
  } catch {
    // ignore
  }
}
