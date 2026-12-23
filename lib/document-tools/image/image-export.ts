/**
 * Injects DPI metadata into JPEG (JFIF APP0) or PNG (pHYs chunk) blobs.
 */
export async function injectDpiMetadata(blob: Blob, dpi: number): Promise<Blob> {
  const safeDpi = Math.max(72, Math.min(2400, Math.round(dpi)));

  if (blob.type === "image/jpeg") {
    const buffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    // Check SOI (FF D8) and APP0 JFIF (FF E0 ... JFIF\0)
    if (
      bytes.length > 20 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff &&
      bytes[3] === 0xe0 &&
      bytes[6] === 0x4a && // J
      bytes[7] === 0x46 && // F
      bytes[8] === 0x49 && // I
      bytes[9] === 0x46 && // F
      bytes[10] === 0x00
    ) {
      const patched = new Uint8Array(bytes);
      patched[13] = 1; // units = dots per inch
      patched[14] = (safeDpi >> 8) & 0xff;
      patched[15] = safeDpi & 0xff;
      patched[16] = (safeDpi >> 8) & 0xff;
      patched[17] = safeDpi & 0xff;
      return new Blob([patched], { type: "image/jpeg" });
    }
    return blob;
  }

  if (blob.type === "image/png") {
    const buffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    // Verify PNG signature
    if (bytes.length < 33 || bytes[0] !== 0x89 || bytes[1] !== 0x50) {
      return blob;
    }
    const ppm = Math.round(safeDpi / 0.0254); // pixels per meter
    const physChunk = new Uint8Array(21);
    const view = new DataView(physChunk.buffer);
    view.setUint32(0, 9, false); // chunk length
    physChunk.set([0x70, 0x48, 0x59, 0x73], 4); // "pHYs"
    view.setUint32(8, ppm, false); // X ppm
    view.setUint32(12, ppm, false); // Y ppm
    physChunk[16] = 1; // unit = meter
    const crc = crc32(physChunk.subarray(4, 17));
    view.setUint32(17, crc, false);

    // Insert right after IHDR (byte 33)
    const out = new Uint8Array(bytes.length + physChunk.length);
    out.set(bytes.subarray(0, 33), 0);
    out.set(physChunk, 33);
    out.set(bytes.subarray(33), 33 + physChunk.length);
    return new Blob([out], { type: "image/png" });
  }

  return blob;
}

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i];
    for (let j = 0; j < 8; j++) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
