import type { InputEbookFormat, OutputEbookFormat } from "./types";

export interface CompatibilityRule {
  supported: boolean;
  reason?: string;
  notes?: string;
}

export const ALL_INPUT_FORMATS: { id: InputEbookFormat; label: string; ext: string }[] = [
  { id: "epub", label: "EPUB", ext: ".epub" },
  { id: "mobi", label: "MOBI", ext: ".mobi" },
  { id: "azw", label: "AZW", ext: ".azw" },
  { id: "azw3", label: "AZW3 (KF8)", ext: ".azw3" },
  { id: "fb2", label: "FB2", ext: ".fb2" },
  { id: "cbz", label: "CBZ", ext: ".cbz" },
  { id: "pdf", label: "PDF", ext: ".pdf" },
];

export const ALL_OUTPUT_FORMATS: { id: OutputEbookFormat; label: string; ext: string }[] = [
  { id: "epub", label: "EPUB", ext: ".epub" },
  { id: "mobi", label: "MOBI", ext: ".mobi" },
  { id: "pdf", label: "PDF", ext: ".pdf" },
  { id: "fb2", label: "FB2", ext: ".fb2" },
  { id: "cbz", label: "CBZ", ext: ".cbz" },
  { id: "azw3", label: "AZW3", ext: ".azw3" },
];

const AZW3_OUTPUT_REASON =
  "AZW3 (KF8) output is disabled: no MIT-licensed browser KF8 binary encoder exists. Use MOBI or EPUB instead.";

export function getCompatibility(
  input: InputEbookFormat,
  output: OutputEbookFormat
): CompatibilityRule {
  if (input === output) {
    return { supported: false, reason: "Source and target formats are identical." };
  }

  if (output === "azw3") {
    return { supported: false, reason: AZW3_OUTPUT_REASON };
  }

  const matrix: Record<InputEbookFormat, Partial<Record<OutputEbookFormat, CompatibilityRule>>> = {
    epub: {
      mobi: { supported: true, notes: "Generates unencrypted PalmDOC MOBI6 with metadata and chapters." },
      pdf: { supported: true, notes: "Renders chapters into a clean paginated Letter/A4 PDF." },
      fb2: { supported: true, notes: "Converts chapters and metadata to FictionBook 2.0 XML." },
      cbz: { supported: true, notes: "Extracts embedded images into a CBZ archive (only meaningful for image/comic EPUBs)." },
    },
    mobi: {
      epub: { supported: true, notes: "Extracts chapters, metadata, and images from DRM-free MOBI into valid EPUB." },
      pdf: { supported: true, notes: "Renders extracted MOBI chapters into a paginated PDF." },
      fb2: { supported: true, notes: "Converts DRM-free MOBI chapters to FictionBook 2.0 XML." },
      cbz: { supported: false, reason: "MOBI text books cannot be meaningfully converted to comic image archives." },
    },
    azw: {
      epub: { supported: true, notes: "Supports DRM-free AZW files; DRM-protected Kindle files are rejected." },
      pdf: { supported: true, notes: "Renders DRM-free AZW chapters into PDF." },
      fb2: { supported: true, notes: "Converts DRM-free AZW to FB2 XML." },
      mobi: { supported: true, notes: "Repackages DRM-free AZW into standard PalmDOC MOBI." },
      cbz: { supported: false, reason: "AZW text books cannot be converted to CBZ image archives." },
    },
    azw3: {
      epub: { supported: true, notes: "Supports DRM-free KF8/AZW3 files; DRM-protected Kindle files are rejected." },
      pdf: { supported: true, notes: "Renders DRM-free AZW3 chapters into PDF." },
      fb2: { supported: true, notes: "Converts DRM-free AZW3 to FB2 XML." },
      mobi: { supported: true, notes: "Converts DRM-free AZW3 to PalmDOC MOBI." },
      cbz: { supported: false, reason: "AZW3 text books cannot be converted to CBZ image archives." },
    },
    fb2: {
      epub: { supported: true, notes: "Converts FictionBook chapters, metadata, and embedded images to EPUB." },
      pdf: { supported: true, notes: "Renders FB2 sections into a paginated PDF." },
      mobi: { supported: true, notes: "Converts FB2 chapters into PalmDOC MOBI." },
      cbz: { supported: false, reason: "FB2 text books cannot be converted to CBZ image archives." },
    },
    cbz: {
      pdf: { supported: true, notes: "Preserves natural page order and embeds comic images into PDF pages." },
      epub: { supported: true, notes: "Packages comic page images into a fixed-order image EPUB." },
      mobi: { supported: false, reason: "PalmDOC MOBI6 is text-first; use PDF or EPUB for comic archives." },
      fb2: { supported: false, reason: "FB2 is a text-first XML format unsuitable for comic image archives." },
    },
    pdf: {
      epub: { supported: true, notes: "Extracts selectable text per page into EPUB chapters. Complex multi-column layouts simplify." },
      fb2: { supported: true, notes: "Extracts selectable text per page into FB2 sections." },
      mobi: { supported: true, notes: "Extracts selectable PDF text into PalmDOC MOBI." },
      cbz: { supported: true, notes: "Renders each PDF page as a JPEG image inside a CBZ archive." },
    },
  };

  return (
    matrix[input]?.[output] || {
      supported: false,
      reason: `Conversion from ${input.toUpperCase()} to ${output.toUpperCase()} is not supported.`,
    }
  );
}
