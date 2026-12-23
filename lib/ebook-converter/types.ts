export type InputEbookFormat =
  | "epub"
  | "mobi"
  | "azw"
  | "azw3"
  | "fb2"
  | "cbz"
  | "pdf";

export type OutputEbookFormat =
  | "epub"
  | "mobi"
  | "azw3"
  | "pdf"
  | "fb2"
  | "cbz";

export interface EbookMetadata {
  title: string;
  author: string;
  language: string;
  publisher?: string;
  description?: string;
  identifier?: string;
}

export interface EbookImage {
  id: string;
  href: string;
  mimeType: string;
  data: Uint8Array;
}

export interface EbookChapter {
  id: string;
  title: string;
  html: string;
  text: string;
}

export interface EbookDocument {
  sourceFormat: InputEbookFormat;
  metadata: EbookMetadata;
  chapters: EbookChapter[];
  images: EbookImage[];
  isImageBook?: boolean; // e.g., CBZ or comic EPUB
}

export interface ConversionOptions {
  pageSize?: "letter" | "a4";
  fontSizePt?: number;
  preserveImages?: boolean;
  onProgress?: (pct: number, message: string) => void;
}

export interface ConversionOutput {
  blob: Blob;
  filename: string;
  outputFormat: OutputEbookFormat;
  sizeBytes: number;
  warnings: string[];
}
