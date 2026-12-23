import { strToU8 } from "fflate";
import type { EbookDocument } from "../types";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildExthHeader(title: string, author: string, language: string): Uint8Array {
  const records: { type: number; data: Uint8Array }[] = [
    { type: 100, data: strToU8(author || "Unknown Author") },
    { type: 503, data: strToU8(title || "Converted eBook") },
    { type: 524, data: strToU8(language || "en") },
  ];

  const payloadSize = records.reduce((s, r) => s + 8 + r.data.length, 0);
  const rawLen = 12 + payloadSize;
  const pad = (4 - (rawLen % 4)) % 4;
  const buf = new Uint8Array(rawLen + pad);
  const view = new DataView(buf.buffer);

  buf.set(strToU8("EXTH"), 0);
  view.setUint32(4, rawLen, false);
  view.setUint32(8, records.length, false);

  let pos = 12;
  for (const r of records) {
    view.setUint32(pos, r.type, false);
    view.setUint32(pos + 4, 8 + r.data.length, false);
    buf.set(r.data, pos + 8);
    pos += 8 + r.data.length;
  }
  return buf;
}

/**
 * Generates an unencrypted PalmDOC MOBI6 (.mobi) binary from an EbookDocument.
 */
export function generateMobiBytes(doc: EbookDocument): Uint8Array {
  const title = doc.metadata.title || "Converted eBook";
  const author = doc.metadata.author || "Unknown Author";
  const language = doc.metadata.language || "en";

  const bodyHtml = doc.chapters
    .map((ch) => {
      const paras = ch.text
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join("");
      return `<h2>${escapeHtml(ch.title)}</h2>${paras}<mbp:pagebreak/>`;
    })
    .join("");

  const fullHtml = `<html><head><title>${escapeHtml(title)}</title></head><body>${bodyHtml}</body></html>`;
  const textBytes = strToU8(fullHtml);

  // Split text into 4096-byte PalmDOC records (uncompressed, compression = 1)
  const RECORD_SIZE = 4096;
  const textRecords: Uint8Array[] = [];
  for (let i = 0; i < textBytes.length; i += RECORD_SIZE) {
    textRecords.push(textBytes.slice(i, i + RECORD_SIZE));
  }
  if (textRecords.length === 0) {
    textRecords.push(strToU8("<html><body></body></html>"));
  }

  const exth = buildExthHeader(title, author, language);
  const titleBytes = strToU8(title);

  // Record 0: 16-byte PalmDOC + 232-byte MOBI header + EXTH + FullName
  const mobiHeaderLen = 232;
  const fullNameOffset = 16 + mobiHeaderLen + exth.length;
  const rec0Len = fullNameOffset + titleBytes.length + 2;
  const rec0 = new Uint8Array(rec0Len);
  const r0View = new DataView(rec0.buffer);

  // PalmDOC header
  r0View.setUint16(0, 1, false); // compression = 1 (none)
  r0View.setUint32(4, textBytes.length, false);
  r0View.setUint16(8, textRecords.length, false);
  r0View.setUint16(10, RECORD_SIZE, false);
  r0View.setUint16(12, 0, false); // encryption = 0 (none)

  // MOBI header
  rec0.set(strToU8("MOBI"), 16);
  r0View.setUint32(20, mobiHeaderLen, false);
  r0View.setUint32(24, 2, false); // mobiType = 2 (Mobipocket Book)
  r0View.setUint32(28, 65001, false); // UTF-8
  r0View.setUint32(32, 123456789, false); // uniqueId
  r0View.setUint32(36, 6, false); // fileVersion = 6
  r0View.setUint32(80, 0xffffffff, false); // firstNonBookIndex
  r0View.setUint32(84, fullNameOffset, false);
  r0View.setUint32(88, titleBytes.length, false);
  r0View.setUint32(92, 0x0409, false); // en-US locale
  r0View.setUint32(104, 6, false); // minVersion
  r0View.setUint32(108, 0xffffffff, false); // firstImageIndex
  r0View.setUint32(128, 0x40, false); // EXTH flag bit 6 (0x40)

  rec0.set(exth, 16 + mobiHeaderLen);
  rec0.set(titleBytes, fullNameOffset);

  const eofRecord = new Uint8Array([0xe9, 0x8e, 0x0d, 0x0a]);
  const allRecords = [rec0, ...textRecords, eofRecord];

  // PalmDB header (78 bytes) + record info list (8 bytes per record)
  const headerSize = 78 + allRecords.length * 8 + 2;
  const totalSize = headerSize + allRecords.reduce((s, r) => s + r.length, 0);
  const out = new Uint8Array(totalSize);
  const outView = new DataView(out.buffer);

  const dbNameBytes = strToU8(title.replace(/[^\x20-\x7E]/g, "_").slice(0, 31));
  out.set(dbNameBytes, 0);
  outView.setUint16(32, 0, false); // attributes
  outView.setUint16(34, 0, false); // version
  outView.setUint32(36, Math.floor(Date.now() / 1000), false);
  outView.setUint32(40, Math.floor(Date.now() / 1000), false);
  out.set(strToU8("BOOKMOBI"), 60);
  outView.setUint16(76, allRecords.length, false);

  let dataOffset = headerSize;
  for (let i = 0; i < allRecords.length; i++) {
    const rec = allRecords[i];
    const infoPos = 78 + i * 8;
    outView.setUint32(infoPos, dataOffset, false);
    out[infoPos + 4] = 0;
    outView.setUint32(infoPos + 4, (i * 2) & 0x00ffffff, false);
    out[infoPos + 4] = 0; // attributes = 0
    out.set(rec, dataOffset);
    dataOffset += rec.length;
  }

  return out;
}
