import { zipSync } from "fflate";
import type { OutputFormat } from "../types";

export interface TransformOptions {
  rotateDeg: 0 | 90 | 180 | 270;
  flipHorizontal: boolean;
  flipVertical: boolean;
  preserveTransparency?: boolean;
  backgroundColor?: string;
}

export function transformImageToCanvas(
  bitmap: ImageBitmap,
  opts: TransformOptions
): HTMLCanvasElement {
  const {
    rotateDeg,
    flipHorizontal,
    flipVertical,
    preserveTransparency = true,
    backgroundColor = "#FFFFFF",
  } = opts;

  const swap = rotateDeg === 90 || rotateDeg === 270;
  const outW = swap ? bitmap.height : bitmap.width;
  const outH = swap ? bitmap.width : bitmap.height;

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Failed to acquire 2D canvas context.");

  if (!preserveTransparency) {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, outW, outH);
  }

  ctx.save();
  ctx.translate(outW / 2, outH / 2);
  ctx.rotate((rotateDeg * Math.PI) / 180);
  ctx.scale(flipHorizontal ? -1 : 1, flipVertical ? -1 : 1);
  ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
  ctx.restore();

  return canvas;
}

export async function canvasToEncodedBlob(
  canvas: HTMLCanvasElement,
  format: OutputFormat,
  quality = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Image encoding failed."))),
      format,
      quality
    );
  });
}

export async function createZipFromFiles(
  files: { name: string; blob: Blob }[]
): Promise<Blob> {
  const map: Record<string, Uint8Array> = {};
  for (const f of files) {
    map[f.name] = new Uint8Array(await f.blob.arrayBuffer());
  }
  const zipped = zipSync(map, { level: 6 });
  return new Blob([zipped as unknown as BlobPart], { type: "application/zip" });
}
