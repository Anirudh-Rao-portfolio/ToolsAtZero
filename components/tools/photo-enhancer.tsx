"use client";

import { useEffect, useState, useCallback } from "react";
import type { LoadedImage, OutputFormat } from "@/lib/document-tools/types";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import { enhancePhotoToCanvas } from "@/lib/document-tools/image/image-enhance";
import { canvasToEncodedBlob } from "@/lib/document-tools/image/image-transform";
import { formatBytes } from "@/lib/document-tools/image/image-dimensions";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { UploadZone } from "@/components/document-tools/UploadZone";
import { Download, RefreshCw } from "lucide-react";

export default function PhotoEnhancerTool() {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [brightness, setBrightness] = useState<number>(0);
  const [contrast, setContrast] = useState<number>(0);
  const [saturation, setSaturation] = useState<number>(0);
  const [exposure, setExposure] = useState<number>(0);
  const [sharpness, setSharpness] = useState<number>(0);

  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [compareMode, setCompareMode] = useState<"after" | "before">("after");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);

  useEffect(() => {
    return () => releaseLoadedImage(image);
  }, [image]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    try {
      const loaded = await loadImageFile(files[0], ["image/jpeg", "image/png", "image/webp"]);
      releaseLoadedImage(image);
      setImage(loaded);
      setFormat(loaded.mimeType === "image/png" ? "image/png" : "image/jpeg");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load photo.");
    }
  };

  const handleReset = () => {
    setBrightness(0);
    setContrast(0);
    setSaturation(0);
    setExposure(0);
    setSharpness(0);
  };

  const renderEnhanced = useCallback(async () => {
    if (!image) return;
    const canvas = enhancePhotoToCanvas(image.bitmap, {
      brightness,
      contrast,
      saturation,
      exposure,
      sharpness,
    });
    const blob = await canvasToEncodedBlob(canvas, format, 0.93);
    const url = URL.createObjectURL(blob);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setOutputBlob(blob);
  }, [image, brightness, contrast, saturation, exposure, sharpness, format]);

  useEffect(() => {
    if (!image) return;
    const timer = setTimeout(() => {
      void renderEnhanced();
    }, 100);
    return () => clearTimeout(timer);
  }, [image, renderEnhanced]);

  const ext = format.replace("image/", "").replace("jpeg", "jpg");
  const outName = image
    ? `${image.name.replace(/\.[^.]+$/, "")}-enhanced.${ext}`
    : `enhanced.${ext}`;

  return (
    <div className="space-y-6">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept="image/jpeg,image/png,image/webp"
        label="Upload photo to enhance"
        hint="Adjust brightness, contrast, saturation, exposure, and sharpness locally."
        error={error}
      />

      {image && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 border border-black bg-background p-4 space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-black/15 pb-2">
              <span className="font-bold uppercase">Adjustments</span>
              <button
                type="button"
                onClick={handleReset}
                className="border border-black bg-secondary px-2 py-1 text-[10px] font-bold uppercase inline-flex items-center gap-1"
              >
                <RefreshCw size={11} /> Reset
              </button>
            </div>

            {(
              [
                { label: "Brightness", val: brightness, set: setBrightness, min: -60, max: 60 },
                { label: "Contrast", val: contrast, set: setContrast, min: -60, max: 60 },
                { label: "Saturation", val: saturation, set: setSaturation, min: -80, max: 80 },
                { label: "Exposure", val: exposure, set: setExposure, min: -60, max: 60 },
                { label: "Sharpness", val: sharpness, set: setSharpness, min: 0, max: 100 },
              ] as const
            ).map((ctrl) => (
              <div key={ctrl.label} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="uppercase text-muted-foreground">{ctrl.label}</span>
                  <span className="font-bold">{ctrl.val}</span>
                </div>
                <input
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  value={ctrl.val}
                  onChange={(e) => ctrl.set(parseInt(e.target.value, 10))}
                  className="w-full accent-black"
                />
              </div>
            ))}

            <div className="pt-2 border-t border-black/15 space-y-1.5">
              <span className="block font-bold uppercase text-[11px]">Export Format</span>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                {(
                  [
                    { label: "JPG", val: "image/jpeg" },
                    { label: "PNG", val: "image/png" },
                    { label: "WebP", val: "image/webp" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.val}
                    type="button"
                    onClick={() => setFormat(f.val)}
                    className={`border border-black py-1.5 font-bold ${
                      format === f.val ? "bg-black text-white" : "bg-background"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 border border-black bg-background p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-black/15 pb-2 font-mono text-xs">
              <span className="font-bold uppercase">
                Preview {outputBlob ? `(${formatBytes(outputBlob.size)})` : ""}
              </span>
              <div className="flex border border-black text-[10px] font-bold uppercase">
                <button
                  type="button"
                  onClick={() => setCompareMode("after")}
                  className={`px-2.5 py-1 ${compareMode === "after" ? "bg-black text-white" : "bg-background"}`}
                >
                  After
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode("before")}
                  className={`px-2.5 py-1 border-l border-black ${compareMode === "before" ? "bg-black text-white" : "bg-background"}`}
                >
                  Before
                </button>
              </div>
            </div>

            {previewUrl && (
              <div className="border border-black/20 bg-secondary/30 p-3 flex justify-center">
                <img
                  src={compareMode === "after" ? previewUrl : image.previewUrl}
                  alt="Enhanced photo preview"
                  className="max-h-80 max-w-full object-contain"
                />
              </div>
            )}

            <button
              type="button"
              disabled={!outputBlob}
              onClick={() => outputBlob && triggerBlobDownload(outputBlob, outName)}
              className="w-full border border-black bg-accent text-black font-mono text-xs font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-colors"
            >
              <Download size={15} />
              Download Enhanced {ext.toUpperCase()}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
