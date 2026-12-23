import type { EbookChapter, EbookDocument, EbookMetadata, InputEbookFormat } from "../types";

function checkPalmDrm(buffer: ArrayBuffer): void {
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 86) {
    throw new Error("Malformed MOBI/Kindle file: file too small.");
  }
  const view = new DataView(buffer);
  const numRecords = view.getUint16(76, false);
  if (numRecords < 1 || 78 + numRecords * 8 > bytes.length) {
    throw new Error("Malformed MOBI/Kindle record table.");
  }
  const rec0Offset = view.getUint32(78, false);
  if (rec0Offset + 16 > bytes.length) {
    throw new Error("Malformed MOBI/Kindle record 0.");
  }
  const encryptionType = view.getUint16(rec0Offset + 12, false);
  if (encryptionType !== 0) {
    throw new Error(
      `DRM-protected Kindle/MOBI file detected (encryption type ${encryptionType}). ToolsAtZero does not bypass or remove DRM.`
    );
  }
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/(p|div|h[1-6]|li|br|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function parseMobiOrKindleFile(
  file: File,
  sourceFormat: Extract<InputEbookFormat, "mobi" | "azw" | "azw3">
): Promise<EbookDocument> {
  const buffer = await file.arrayBuffer();
  checkPalmDrm(buffer);

  const { initMobiFile, initKf8File } = await import("@lingo-reader/mobi-parser");

  let parserObj: Awaited<ReturnType<typeof initMobiFile>> | Awaited<ReturnType<typeof initKf8File>>;
  try {
    parserObj = sourceFormat === "azw3" ? await initKf8File(file) : await initMobiFile(file);
  } catch (err) {
    if (sourceFormat === "azw3") {
      // Fallback for older hybrid AZW3 files
      parserObj = await initMobiFile(file);
    } else {
      throw err;
    }
  }

  try {
    const rawMeta = parserObj.getMetadata();
    const metadata: EbookMetadata = {
      title: rawMeta.title || file.name.replace(/\.[^.]+$/, ""),
      author: Array.isArray(rawMeta.author)
        ? rawMeta.author.join(", ") || "Unknown Author"
        : rawMeta.author || "Unknown Author",
      language: rawMeta.language || "en",
      publisher: rawMeta.publisher || undefined,
      description: rawMeta.description || undefined,
      identifier: rawMeta.identifier || undefined,
    };

    const spine = parserObj.getSpine();
    const toc = parserObj.getToc();
    const chapters: EbookChapter[] = [];

    for (let i = 0; i < spine.length; i++) {
      const item = spine[i];
      const loaded = parserObj.loadChapter(item.id);
      if (!loaded || !loaded.html) continue;

      const tocMatch = toc.find((t) => t.href.includes(item.id));
      const cleanText = stripHtml(loaded.html);
      if (!cleanText && !loaded.html.includes("<img")) continue;

      chapters.push({
        id: item.id || `chap_${i + 1}`,
        title: tocMatch?.label || `Chapter ${chapters.length + 1}`,
        html: loaded.html,
        text: cleanText,
      });
    }

    if (chapters.length === 0) {
      throw new Error(
        `No readable chapters found in ${sourceFormat.toUpperCase()} file. It may use an unsupported Kindle structure or DRM.`
      );
    }

    return {
      sourceFormat,
      metadata,
      chapters,
      images: [],
    };
  } finally {
    parserObj.destroy();
  }
}
