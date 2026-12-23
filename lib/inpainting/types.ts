export type InpaintAlgorithm = "telea" | "navier-stokes";

export interface InpaintOptions {
  algorithm: InpaintAlgorithm;
  radius: number; // Inpainting radius (e.g. 3 - 15)
  iterations?: number; // For iterative PDE methods
  onProgress?: (progress: number) => void;
}

export interface InpaintJobData {
  id: string;
  imageData: ImageData;
  maskData: Uint8Array; // 1 = inpaint, 0 = keep
  options: {
    algorithm: InpaintAlgorithm;
    radius: number;
    iterations?: number;
  };
}

export interface InpaintJobResult {
  id: string;
  success: boolean;
  imageData?: ImageData;
  error?: string;
  executionTimeMs: number;
  pixelsReconstructed: number;
}

export type EditorMode = "brush" | "eraser" | "clone" | "pan";

export interface CloneSource {
  x: number;
  y: number;
  active: boolean;
}

export interface HistoryState {
  imageData: ImageData;
  description: string;
}

export function createImageDataObject(
  pixels: Uint8ClampedArray,
  width: number,
  height: number
): ImageData {
  if (typeof ImageData !== "undefined") {
    const Ctor = ImageData as unknown as new (
      data: Uint8ClampedArray,
      w: number,
      h: number
    ) => ImageData;
    return new Ctor(pixels, width, height);
  }
  return {
    width,
    height,
    data: pixels,
    colorSpace: "srgb" as PredefinedColorSpace,
  } as ImageData;
}

