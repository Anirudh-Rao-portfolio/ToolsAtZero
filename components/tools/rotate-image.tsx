"use client";

import { useEffect, useRef, useState } from "react";
import type { LoadedImage, OutputFormat } from "@/lib/document-tools/types";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import {
  canvasToEncodedBlob,
  createZipFromFiles,
  transformImageToCanvas,
} from "@/lib/document-tools/image/image-transform";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { UploadZone } from "@/components/document-tools/UploadZone";
import {
  RotateCw,
  RotateCcw,
  FlipHorizontal2,
  FlipVertical2,
  RefreshCw,
  Download,
  Archive,
} from "lucide-react";

export default function RotateImageTool() {
  const [images, setImages] = useState<LoadedImage[]>([]);
  const [rotateDeg, setRotateDeg] = useState<0 | 90 | 180 | 270>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [format, setFormat] = useState<OutputFormat>("image/png");
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<boolean>(false);
  const imagesRef = useRef<LoadedImage[]>([]);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => releaseLoadedImage(img));
    };
  }, []);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    const loaded: LoadedImage[] = [];
    for (const f of files.slice(0, 20)) {
      try {
        loaded.push(await loadImageFile(f, ["image/jpeg", "image/png", "image/webp"]));
      } catch (err) {
        setError(err instanceof Error ? err.message : `Failed to load ${f.name}`);
      }
    }
    if (loaded.length > 0) {
      imagesRef.current.forEach((img) => releaseLoadedImage(img));
      setImages(loaded);
      if (loaded[0].mimeType === "image/jpeg") setFormat("image/jpeg");
    }
  };

  const rotateBy = (delta: 90 | 270) => {
    setRotateDeg((prev) => (((prev + delta) % 360) as 0 | 90 | 180 | 270));
  };

  const handleReset = () => {
    setRotateDeg(0);
    setFlipH(false);
    setFlipV(false);
  };

  const handleDownload = async () => {
    if (images.length === 0) return;
    setExporting(true);
    try {
      const preserveTransparency = format !== "image/jpeg";
      const ext = format.replace("image/", "").replace("jpeg", "jpg");

      if (images.length === 1) {
        const canvas = transformImageToCanvas(images[0].bitmap, {
          rotateDeg,
          flipHorizontal: flipH,
          flipVertical: flipV,
          preserveTransparency,
        });
        const blob = await canvasToEncodedBlob(canvas, format, 0.92);
        const name = images[0].name.replace(/\.[^.]+$/, "") + `-rotated.${ext}`;
        triggerBlobDownload(blob, name);
      } else {
        const encoded = await Promise.all(
          images.map(async (img) => {
            const canvas = transformImageToCanvas(img.bitmap, {
              rotateDeg,
              flipHorizontal: flipH,
              flipVertical: flipV,
              preserveTransparency,
            });
            const blob = await canvasToEncodedBlob(canvas, format, 0.92);
            return {
              name: img.name.replace(/\.[^.]+$/, "") + `-rotated.${ext}`,
              blob,
            };
          })
        );
        const zipBlob = await createZipFromFiles(encoded);
        triggerBlobDownload(zipBlob, `rotated-images-${images.length}.zip`);
      }
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept="image/jpeg,image/png,image/webp"
        multiple
        label="Upload image(s) to rotate or flip"
        hint="Supports JPG, PNG, WebP (up to 20 images at once). Preserves PNG/WebP transparency."
        error={error}
      />

      {images.length > 0 && (
        <div className="space-y-4">
          <div className="border border-black bg-secondary/40 p-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => rotateBy(270)}
                className="border border-black bg-background px-2.5 py-1.5 font-bold uppercase inline-flex items-center gap-1 hover:bg-accent"
              >
                <RotateCcw size={13} /> -90°
              </button>
              <button
                type="button"
                onClick={() => rotateBy(90)}
                className="border border-black bg-background px-2.5 py-1.5 font-bold uppercase inline-flex items-center gap-1 hover:bg-accent"
              >
                <RotateCw size={13} /> +90°
              </button>
              <button
                type="button"
                onClick={() => setRotateDeg((d) => (((d + 180) % 360) as 0 | 90 | 180 | 270))}
                className="border border-black bg-background px-2.5 py-1.5 font-bold uppercase hover:bg-accent"
              >
                180°
              </button>
              <button
                type="button"
                onClick={() => setFlipH((v) => !v)}
                className={`border border-black px-2.5 py-1.5 font-bold uppercase inline-flex items-center gap-1 ${
                  flipH ? "bg-black text-white" : "bg-background hover:bg-accent"
                }`}
              >
                <FlipHorizontal2 size={13} /> Flip H
              </button>
              <button
                type="button"
                onClick={() => setFlipV((v) => !v)}
                className={`border border-black px-2.5 py-1.5 font-bold uppercase inline-flex items-center gap-1 ${
                  flipV ? "bg-black text-white" : "bg-background hover:bg-accent"
                }`}
              >
                <FlipVertical2 size={13} /> Flip V
              </button>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as OutputFormat)}
                className="border border-black bg-background px-2 py-1.5 text-xs"
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/webp">WebP</option>
              </select>
              <button
                type="button"
                onClick={handleReset}
                className="border border-black bg-background px-2.5 py-1.5 uppercase inline-flex items-center gap-1"
              >
                <RefreshCw size={12} /> Reset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((img) => (
              <div key={img.previewUrl} className="border border-black bg-background p-3 space-y-2">
                <div className="h-48 flex items-center justify-center bg-secondary/40 border border-black/20 overflow-hidden">
                  <img
                    src={img.previewUrl}
                    alt={img.name}
                    style={{
                      transform: `rotate(${rotateDeg}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
                    }}
                    className="max-h-40 max-w-full object-contain transition-transform duration-150"
                  />
                </div>
                <p className="font-mono text-[11px] truncate font-bold">{img.name}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={exporting}
            onClick={() => void handleDownload()}
            className="w-full border border-black bg-accent text-black font-mono text-xs font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-colors"
          >
            {images.length > 1 ? <Archive size={15} /> : <Download size={15} />}
            {exporting
              ? "Exporting..."
              : images.length > 1
                ? `Download ${images.length} Rotated Images (ZIP)`
                : `Download Rotated ${format.replace("image/", "").toUpperCase()}`}
          </button>
        </div>
      )}
    </div>
  );
}
