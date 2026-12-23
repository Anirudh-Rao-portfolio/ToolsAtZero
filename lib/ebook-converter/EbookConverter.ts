import type {
  ConversionOptions,
  ConversionOutput,
  EbookDocument,
  InputEbookFormat,
  OutputEbookFormat,
} from "./types";
import { getCompatibility } from "./ConversionCompatibility";
import { validateGeneratedOutput } from "./OutputValidator";
import { parseEpubBuffer } from "./parsers/epub-parser";
import { parseFb2Buffer } from "./parsers/fb2-parser";
import { parseMobiOrKindleFile } from "./parsers/mobi-parser";
import { parseCbzBuffer } from "./parsers/cbz-parser";
import { parsePdfForEbook } from "./parsers/pdf-parser";
import { generateEpubBytes } from "./generators/epub-generator";
import { generateMobiBytes } from "./generators/mobi-generator";
import { generateFb2Bytes } from "./generators/fb2-generator";
import { generateCbzBytes } from "./generators/cbz-generator";
import { generatePdfFromEbook } from "./generators/pdf-generator";

const OUTPUT_MIMES: Record<OutputEbookFormat, string> = {
  epub: "application/epub+zip",
  mobi: "application/x-mobipocket-ebook",
  azw3: "application/vnd.amazon.ebook",
  pdf: "application/pdf",
  fb2: "application/x-fictionbook+xml",
  cbz: "application/vnd.comicbook+zip",
};

export async function convertEbookFile(
  file: File,
  inputFormat: InputEbookFormat,
  outputFormat: OutputEbookFormat,
  options: ConversionOptions = {}
): Promise<ConversionOutput> {
  const { onProgress } = options;
  const compat = getCompatibility(inputFormat, outputFormat);
  if (!compat.supported) {
    throw new Error(compat.reason || "Unsupported conversion combination.");
  }

  const warnings: string[] = [];
  onProgress?.(10, `Parsing ${inputFormat.toUpperCase()} structure...`);

  let doc: EbookDocument;
  switch (inputFormat) {
    case "epub":
      doc = parseEpubBuffer(await file.arrayBuffer());
      break;
    case "fb2":
      doc = parseFb2Buffer(await file.arrayBuffer());
      break;
    case "mobi":
    case "azw":
    case "azw3":
      doc = await parseMobiOrKindleFile(file, inputFormat);
      break;
    case "cbz":
      doc = parseCbzBuffer(await file.arrayBuffer(), file.name);
      break;
    case "pdf":
      doc = await parsePdfForEbook(file, outputFormat, onProgress);
      if (outputFormat !== "cbz") {
        warnings.push(
          "PDF text extraction preserves page order; complex multi-column tables and custom layouts are simplified."
        );
      }
      break;
  }

  onProgress?.(55, `Generating ${outputFormat.toUpperCase()} output...`);

  let outBytes: Uint8Array;
  switch (outputFormat) {
    case "epub":
      outBytes = generateEpubBytes(doc);
      break;
    case "mobi":
      outBytes = generateMobiBytes(doc);
      break;
    case "fb2":
      outBytes = generateFb2Bytes(doc);
      break;
    case "cbz":
      outBytes = generateCbzBytes(doc);
      break;
    case "pdf":
      outBytes = await generatePdfFromEbook(doc, options);
      break;
    case "azw3":
      throw new Error("AZW3 output is not supported in browser JS.");
  }

  onProgress?.(90, `Validating ${outputFormat.toUpperCase()} output...`);
  validateGeneratedOutput(outBytes, outputFormat);

  const blob = new Blob([outBytes as unknown as BlobPart], {
    type: OUTPUT_MIMES[outputFormat],
  });
  const baseName = file.name.replace(/\.[^.]+$/, "") || "ebook";
  const filename = `${baseName}.${outputFormat}`;

  onProgress?.(100, "Conversion complete");

  return {
    blob,
    filename,
    outputFormat,
    sizeBytes: blob.size,
    warnings,
  };
}
