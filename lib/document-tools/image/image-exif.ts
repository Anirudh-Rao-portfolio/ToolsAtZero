export interface ImageMetadataInfo {
  orientation: number; // 1..8
  dpiX: number | null;
  dpiY: number | null;
}

export async function readImageMetadata(file: File): Promise<ImageMetadataInfo> {
  const result: ImageMetadataInfo = { orientation: 1, dpiX: null, dpiY: null };
  const buf = await file.slice(0, 65536).arrayBuffer();
  const bytes = new Uint8Array(buf);
  const view = new DataView(buf);

  // PNG pHYs
  if (bytes.length > 33 && bytes[0] === 0x89 && bytes[1] === 0x50) {
    let offset = 8;
    while (offset + 12 < bytes.length) {
      const len = view.getUint32(offset, false);
      const type = String.fromCharCode(
        bytes[offset + 4],
        bytes[offset + 5],
        bytes[offset + 6],
        bytes[offset + 7]
      );
      if (type === "pHYs" && len === 9 && offset + 17 < bytes.length) {
        const ppuX = view.getUint32(offset + 8, false);
        const ppuY = view.getUint32(offset + 12, false);
        const unit = bytes[offset + 16];
        if (unit === 1 && ppuX > 0) {
          result.dpiX = Math.round(ppuX * 0.0254);
          result.dpiY = Math.round(ppuY * 0.0254);
        }
        break;
      }
      if (type === "IDAT" || type === "IEND") break;
      offset += 12 + len;
    }
    return result;
  }

  // JPEG APP0 (JFIF) + APP1 (EXIF)
  if (bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 4 < bytes.length) {
      if (bytes[offset] !== 0xff) break;
      const marker = bytes[offset + 1];
      if (marker === 0xda || marker === 0xd9) break;
      const segLen = view.getUint16(offset + 2, false);

      // APP0 JFIF
      if (
        marker === 0xe0 &&
        segLen >= 14 &&
        offset + 16 < bytes.length &&
        bytes[offset + 4] === 0x4a &&
        bytes[offset + 5] === 0x46
      ) {
        const units = bytes[offset + 11];
        const xDensity = view.getUint16(offset + 12, false);
        const yDensity = view.getUint16(offset + 14, false);
        if (units === 1 && xDensity > 0) {
          result.dpiX = xDensity;
          result.dpiY = yDensity;
        } else if (units === 2 && xDensity > 0) {
          result.dpiX = Math.round(xDensity * 2.54);
          result.dpiY = Math.round(yDensity * 2.54);
        }
      }

      // APP1 EXIF Orientation
      if (
        marker === 0xe1 &&
        offset + 18 < bytes.length &&
        bytes[offset + 4] === 0x45 &&
        bytes[offset + 5] === 0x78 &&
        bytes[offset + 6] === 0x69 &&
        bytes[offset + 7] === 0x66
      ) {
        const tiffStart = offset + 10;
        if (tiffStart + 8 < bytes.length) {
          const little = bytes[tiffStart] === 0x49 && bytes[tiffStart + 1] === 0x49;
          const ifdOffset = view.getUint32(tiffStart + 4, little);
          const ifdPos = tiffStart + ifdOffset;
          if (ifdPos + 2 < bytes.length) {
            const entries = view.getUint16(ifdPos, little);
            for (let i = 0; i < entries; i++) {
              const entryPos = ifdPos + 2 + i * 12;
              if (entryPos + 12 > bytes.length) break;
              const tag = view.getUint16(entryPos, little);
              if (tag === 0x0112) {
                const orient = view.getUint16(entryPos + 8, little);
                if (orient >= 1 && orient <= 8) result.orientation = orient;
                break;
              }
            }
          }
        }
      }

      offset += 2 + segLen;
    }
  }

  return result;
}
