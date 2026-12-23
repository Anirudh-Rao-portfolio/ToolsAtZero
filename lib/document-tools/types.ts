export type PresetStatus = "official" | "common" | "custom";

export type DimensionUnit = "px" | "mm" | "cm" | "in";

export type OutputFormat = "image/jpeg" | "image/png" | "image/webp";

export interface DocumentPreset {
  id: string;
  name: string;
  authority?: string;
  documentType:
    | "pan-photo"
    | "signature"
    | "passport-photo"
    | "driving-licence"
    | "voter-id";
  width: number;
  height: number;
  unit: DimensionUnit;
  dpi: number;
  minFileSizeKB?: number;
  maxFileSizeKB?: number;
  supportedFormats: OutputFormat[];
  defaultFormat: OutputFormat;
  backgroundRequirement: string;
  defaultBackgroundColor: string;
  sourceUrl?: string;
  sourceLabel?: string;
  verificationDate?: string;
  status: PresetStatus;
  notes?: string;
}

export interface LoadedImage {
  file: File;
  name: string;
  originalSize: number;
  mimeType: string;
  width: number;
  height: number;
  bitmap: ImageBitmap;
  previewUrl: string;
}

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CompressionResult {
  blob: Blob;
  url: string;
  sizeBytes: number;
  width: number;
  height: number;
  quality: number;
  compressionRatio: number;
  targetMet: boolean;
  warning?: string;
}
