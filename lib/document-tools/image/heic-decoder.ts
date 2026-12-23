export async function validateHeicSignature(file: File): Promise<boolean> {
  if (!file || file.size < 12) return false;
  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const boxType = String.fromCharCode(header[4], header[5], header[6], header[7]);
  if (boxType !== "ftyp") return false;
  const brand = String.fromCharCode(header[8], header[9], header[10], header[11]);
  return ["heic", "heix", "hevc", "hevx", "mif1", "msf1", "heif"].includes(brand);
}

export async function decodeHeicToJpegBlob(
  file: File,
  quality = 0.9
): Promise<Blob> {
  const isHeic = await validateHeicSignature(file);
  if (!isHeic) {
    throw new Error("Invalid HEIC/HEIF file signature. Please upload a valid .heic or .heif image.");
  }

  const heic2anyModule = await import("heic2any");
  const heic2any = heic2anyModule.default;

  const result = await heic2any({
    blob: file,
    toType: "image/jpeg",
    quality: Math.max(0.1, Math.min(1, quality)),
  });

  return Array.isArray(result) ? result[0] : result;
}
