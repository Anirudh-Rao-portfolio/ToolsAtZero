export type ProcessingModeId =
  | "local"
  | "local_model"
  | "local_language"
  | "url_fetch"
  | "hybrid";

export interface ProcessingModeInfo {
  id: ProcessingModeId;
  label: string;
  shortBadge: string;
  summary: string;
  networkNote: string;
}

export const CANONICAL_PRIVACY_STATEMENT =
  "Local browser processing wherever supported — no unnecessary file uploads.";

export const CANONICAL_FOOTER_NOTICE =
  "Local browser processing wherever supported — no unnecessary file uploads. Core tools run in browser memory; optional OCR/AI tools download model or language files on first use, and URL tools fetch only the URL you submit.";

export const PROCESSING_MODES: Record<ProcessingModeId, ProcessingModeInfo> = {
  local: {
    id: "local",
    label: "Local browser processing",
    shortBadge: "LOCAL BROWSER",
    summary:
      "Files and inputs are processed locally in your browser memory without being uploaded to ToolsAtZero servers.",
    networkNote: "No file upload requests are sent for processing.",
  },
  local_model: {
    id: "local_model",
    label: "Local processing with optional model download",
    shortBadge: "LOCAL + MODEL DOWNLOAD",
    summary:
      "Images are processed locally in your browser. Running AI segmentation downloads model weights to your browser cache on first use.",
    networkNote:
      "Downloads public model weights on first run; your image itself is not uploaded to ToolsAtZero servers.",
  },
  local_language: {
    id: "local_language",
    label: "Local processing with optional language download",
    shortBadge: "LOCAL + LANGUAGE DATA",
    summary:
      "Documents are processed locally in your browser. Enabling OCR downloads Tesseract language data files to your browser on first use.",
    networkNote:
      "Downloads selected OCR language data on first run; your document itself is not uploaded to ToolsAtZero servers.",
  },
  url_fetch: {
    id: "url_fetch",
    label: "Browser URL fetch",
    shortBadge: "BROWSER URL FETCH",
    summary:
      "Analysis runs in your browser. Fetching a live webpage requests only the URL you submit (subject to target site CORS rules); pasted HTML is analyzed locally.",
    networkNote:
      "Requests only the URL you submit when live fetch is used; no user files are uploaded to ToolsAtZero.",
  },
  hybrid: {
    id: "hybrid",
    label: "Hybrid processing",
    shortBadge: "HYBRID",
    summary:
      "Core parsing runs locally in your browser, with optional network requests only when you trigger an external fetch or model download.",
    networkNote: "Optional network requests occur only when explicitly triggered.",
  },
};

const MODEL_DOWNLOAD_SLUGS = new Set<string>(["remove-background"]);
const LANGUAGE_DOWNLOAD_SLUGS = new Set<string>(["image-ocr", "pdf-to-word"]);
const URL_FETCH_SLUGS = new Set<string>(["seo-audit", "keyword-analyzer"]);

export function getToolProcessingMode(slug: string): ProcessingModeInfo {
  const clean = slug.replace(/^\/tools\//, "").replace(/\/$/, "");
  if (MODEL_DOWNLOAD_SLUGS.has(clean)) return PROCESSING_MODES.local_model;
  if (LANGUAGE_DOWNLOAD_SLUGS.has(clean)) return PROCESSING_MODES.local_language;
  if (URL_FETCH_SLUGS.has(clean)) return PROCESSING_MODES.url_fetch;
  return PROCESSING_MODES.local;
}
