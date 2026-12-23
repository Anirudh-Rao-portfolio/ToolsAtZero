import { getToolProcessingMode, type ProcessingModeInfo } from "@/lib/privacy/processing-modes";
import { PRIORITY_TOOL_OVERRIDES } from "./priority-overrides";

export interface ToolFaqItem {
  question: string;
  answer: string;
}

export interface ToolContentProfile {
  toolId: string;
  processingMode: ProcessingModeInfo;
  keyTakeaways: string[];
  limitations: string[];
  troubleshooting: string[];
  extraFaqs: ToolFaqItem[];
}

const SPECIFIC_OVERRIDES: Record<
  string,
  Partial<Pick<ToolContentProfile, "keyTakeaways" | "limitations" | "troubleshooting" | "extraFaqs">>
> = {
  "compress-pdf": {
    keyTakeaways: [
      "Reduces PDF byte size locally in your browser using pdf-lib stream optimization.",
      "Preserves page count, text searchability, and vector layout without server uploads.",
      "Best savings occur on PDFs with unoptimized object streams or redundant metadata.",
    ],
    limitations: [
      "Already-compressed or image-heavy scanned PDFs may see modest size reductions.",
      "Password-protected PDFs must be unlocked before compression can run.",
      "Very large PDFs (100+ MB) depend on available browser tab RAM.",
    ],
  },
  "merge-pdf": {
    keyTakeaways: [
      "Combines multiple PDF files into a single document in your chosen order.",
      "Runs locally via pdf-lib without uploading sensitive documents.",
      "Preserves original page dimensions and vector text from each source PDF.",
    ],
    limitations: [
      "Encrypted PDFs with owner/user restrictions cannot be merged until unlocked.",
      "Combining dozens of large scanned PDFs can hit mobile browser memory limits.",
    ],
  },
  "pdf-to-word": {
    keyTakeaways: [
      "Extracts text and structure into an editable .docx file locally in your browser.",
      "Supports optional local Tesseract OCR for scanned, image-only PDF pages.",
      "Generates standard Office Open XML (.docx) compatible with Word and Google Docs.",
    ],
    limitations: [
      "Complex multi-column layouts, overlapping graphics, and custom fonts may shift in DOCX.",
      "Enabling OCR downloads Tesseract language data to your browser on first run.",
    ],
  },
  "image-compressor": {
    keyTakeaways: [
      "Compresses JPG, PNG, and WebP images locally using browser Canvas and Workers.",
      "Displays before/after file sizes so you can tune quality before downloading.",
      "Enforces 30 MB file and 36 MP mobile (100 MP desktop) caps to prevent tab crashes.",
    ],
    limitations: [
      "Lossy quality reduction below 60% can introduce visible JPEG compression artifacts.",
      "PNG files with flat graphics compress less than photographic JPEGs unless converted.",
    ],
  },
  "image-merger": {
    keyTakeaways: [
      "Combines multiple images vertically, horizontally, or in a custom grid layout.",
      "Supports JPG, PNG, WebP, and multi-page A4 PDF export locally.",
      "Includes accessible Move Up/Down buttons for mobile touch and keyboard reordering.",
    ],
    limitations: [
      "Each input image is capped at 30 MB and 36 MP on mobile (100 MP on desktop).",
      "Very tall combined canvases may be scaled to stay within browser canvas limits.",
    ],
  },
  "remove-background": {
    keyTakeaways: [
      "Segments foreground subjects from backgrounds directly in your browser.",
      "Exports transparent PNG or solid white/custom background replacements.",
      "Downloads AI segmentation model weights to browser cache on first run only.",
    ],
    limitations: [
      "Fine hair, glass, or low-contrast edges may require manual contrast prep.",
      "First run requires network access to fetch model weights (~tens of MB).",
    ],
  },
  "image-ocr": {
    keyTakeaways: [
      "Extracts text from photos and scanned images using local Tesseract.js OCR.",
      "Supports multiple selectable OCR languages downloaded on first use.",
      "Your source image remains in browser memory and is not uploaded.",
    ],
    limitations: [
      "Blurry, skewed, or low-resolution photos reduce character recognition accuracy.",
      "Selecting a new OCR language downloads its traineddata file on first run.",
    ],
  },
  "seo-audit": {
    keyTakeaways: [
      "Inspects title tags, meta descriptions, headings, canonicals, and Open Graph tags.",
      "Supports both live URL fetch (when target site allows CORS) and pasted HTML.",
      "Does not store audited page HTML on ToolsAtZero servers.",
    ],
    limitations: [
      "Live URL fetch is subject to the target website's CORS policy.",
      "JavaScript-rendered SPAs may differ from raw HTML unless full rendered HTML is pasted.",
    ],
  },
  "keyword-analyzer": {
    keyTakeaways: [
      "Analyzes word frequency, n-gram phrases, and placement in titles, headings, and body.",
      "Works with pasted text/HTML locally or live CORS-permitting URLs.",
      "Reports real on-page counts without fabricating search volumes or rankings.",
    ],
    limitations: [
      "Live URL fetch fails if the target site blocks cross-origin browser requests.",
      "Does not provide Google Search Console impressions or keyword difficulty scores.",
    ],
  },
  "qr-generator": {
    keyTakeaways: [
      "Generates QR codes for URLs, text, WiFi, email, phone, SMS, and vCard locally.",
      "Supports custom colors, error correction levels (L/M/Q/H), and PNG/SVG/JPG export.",
      "Works offline once the page is loaded.",
    ],
    limitations: [
      "Low contrast between foreground and background colors can prevent camera scanning.",
      "Very long text payloads require higher QR density and larger print sizes.",
    ],
  },
  "ebook-converter": {
    keyTakeaways: [
      "Converts DRM-free EPUB, MOBI, AZW, AZW3, FB2, CBZ, and PDF files locally.",
      "Displays only verified compatible output formats in the compatibility matrix.",
      "Protects against archive path traversal and oversized ZIP bombs in CBZ files.",
    ],
    limitations: [
      "DRM-protected Kindle or store eBooks cannot be decrypted or converted.",
      "Complex fixed-layout PDFs convert to text-flow EPUB with simplified layout.",
    ],
  },
};

function buildCategoryDefaults(
  toolName: string,
  category: string,
  mode: ProcessingModeInfo
): Pick<ToolContentProfile, "keyTakeaways" | "limitations" | "troubleshooting"> {
  switch (category) {
    case "pdf":
      return {
        keyTakeaways: [
          `${toolName} processes PDF structures locally in your browser via WebAssembly/pdf-lib.`,
          "No account, watermark, or server file storage is required.",
          "Supports standard non-encrypted PDF documents on desktop and mobile.",
        ],
        limitations: [
          "Password-protected PDFs must be unlocked before processing.",
          "Very large multi-hundred-page PDFs depend on available device RAM.",
          "Corrupted PDF cross-reference tables may fail to parse.",
        ],
        troubleshooting: [
          "If a PDF fails to load, verify it is not encrypted or corrupted by opening it in a PDF viewer.",
          "For large documents on mobile, close unused tabs to free browser memory.",
        ],
      };
    case "image":
      return {
        keyTakeaways: [
          `${toolName} processes images locally in browser Canvas and Web Workers.`,
          "Enforces 30 MB max file size and 36 MP mobile (100 MP desktop) pixel caps for stability.",
          "Supports immediate local download with no server-side image retention.",
        ],
        limitations: [
          "Files larger than 30 MB or 12,000 px on a side are rejected to prevent browser crashes.",
          "Animated GIF/WebP inputs may flatten to the first frame during canvas export.",
          mode.networkNote,
        ],
        troubleshooting: [
          "If an image is rejected for size, resize or compress it first on a desktop browser.",
          "Use PNG output when preserving transparency; use JPG/WebP for smaller photo files.",
        ],
      };
    case "developer":
      return {
        keyTakeaways: [
          `${toolName} runs deterministic parsing/encoding locally in JavaScript.`,
          "Sensitive tokens, JSON payloads, and snippets stay in your browser memory.",
          "Instant copy-to-clipboard output with zero server round-trips.",
        ],
        limitations: [
          "Multi-megabyte text inputs may briefly pause UI rendering on low-memory devices.",
          "Strictly validates syntax and reports exact parser errors on malformed input.",
          "Does not persist input history after you close or reload the tab.",
        ],
        troubleshooting: [
          "Check for trailing commas, unescaped quotes, or mismatched brackets if validation fails.",
          "For huge payloads (>10 MB), split into smaller chunks before formatting.",
        ],
      };
    case "office":
      return {
        keyTakeaways: [
          `${toolName} transforms text and tabular data locally in your browser.`,
          "Handles UTF-8 characters and preserves line/column structure.",
          "Zero server uploads for confidential spreadsheets or notes.",
        ],
        limitations: [
          "Very large CSV/text files (>20 MB) may be slow on mobile browsers.",
          "Malformed quotes or inconsistent delimiters can shift parsed columns.",
          "Formatting styles beyond plain text/CSV depend on target format rules.",
        ],
        troubleshooting: [
          "Ensure UTF-8 encoding and consistent comma/tab delimiters before converting.",
          "Preview the first few rows before downloading large spreadsheet exports.",
        ],
      };
    case "web":
      return {
        keyTakeaways: [
          `${toolName} runs directly in your browser without requiring sign-up.`,
          mode.summary,
          "Outputs clean, standards-compliant code or diagnostics.",
        ],
        limitations: [
          mode.networkNote,
          "Generated snippets should be tested in your target site or server config.",
          "Browser-only checks cannot bypass external site CORS restrictions.",
        ],
        troubleshooting: [
          "If a live URL fetch is blocked by CORS, copy and paste the page HTML directly.",
          "Verify generated tags or rules against your canonical domain before deploying.",
        ],
      };
    case "time":
      return {
        keyTakeaways: [
          `${toolName} computes dates, epochs, and timezones using standard browser Intl/Date APIs.`,
          "Handles daylight saving time (DST) rules reported by your browser.",
          "Runs completely locally with instant updates.",
        ],
        limitations: [
          "Timezone accuracy relies on your operating system's IANA timezone database.",
          "Historical pre-1970 or far-future dates follow proleptic Gregorian calendar rules.",
          "Milliseconds vs seconds epoch inputs must match the selected unit.",
        ],
        troubleshooting: [
          "Verify whether your Unix timestamp is 10 digits (seconds) or 13 digits (milliseconds).",
          "Double-check AM/PM and UTC offset when scheduling across DST boundaries.",
        ],
      };
    case "calculator":
    default:
      return {
        keyTakeaways: [
          `${toolName} calculates results instantly in your browser using deterministic formulas.`,
          "No personal financial or health inputs are transmitted to a server.",
          "Provides clear breakdowns so you can verify assumptions.",
        ],
        limitations: [
          "Results are informational estimates and not professional financial, tax, or medical advice.",
          "Outputs use standard rounding rules and may differ slightly from institution-specific schedules.",
          "Taxes, fees, or regional rules not entered in the form are excluded.",
        ],
        troubleshooting: [
          "Verify percentage vs decimal input format (e.g., 8.5% vs 0.085).",
          "Check selected compounding or currency units before comparing figures.",
        ],
      };
  }
}

export function getToolContentProfile(
  toolName: string,
  slug: string,
  category: string
): ToolContentProfile {
  const cleanSlug = slug.replace(/^\/tools\//, "").replace(/\/$/, "");
  const processingMode = getToolProcessingMode(cleanSlug);
  const defaults = buildCategoryDefaults(toolName, category, processingMode);
  const override = SPECIFIC_OVERRIDES[cleanSlug] || PRIORITY_TOOL_OVERRIDES[cleanSlug];

  const extraFaqs: ToolFaqItem[] = [
    {
      question: `How does ${toolName} handle my files and privacy?`,
      answer: `${modeSentence(processingMode)} ${processingMode.networkNote}`,
    },
    {
      question: `Can I use ${toolName} on mobile phones?`,
      answer: `Yes. ${toolName} is designed for mobile touchscreens as well as desktop browsers, with responsive controls and memory safeguards.`,
    },
    {
      question: `What are the main limitations of ${toolName}?`,
      answer: (override?.limitations || defaults.limitations).join(" "),
    },
  ];

  return {
    toolId: cleanSlug || toolName.toLowerCase().replace(/\s+/g, "-"),
    processingMode,
    keyTakeaways: override?.keyTakeaways || defaults.keyTakeaways,
    limitations: override?.limitations || defaults.limitations,
    troubleshooting: override?.troubleshooting || defaults.troubleshooting,
    extraFaqs: override?.extraFaqs || extraFaqs,
  };
}

function modeSentence(mode: ProcessingModeInfo): string {
  return mode.summary;
}
