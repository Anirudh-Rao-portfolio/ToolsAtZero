"use client";

import { useEffect, useState } from "react";
import type { LoadedImage, OutputFormat } from "@/lib/document-tools/types";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import { readImageMetadata } from "@/lib/document-tools/image/image-exif";
import { fromPixels, formatBytes, toPixels } from "@/lib/document-tools/image/image-dimensions";
import { renderToCanvas } from "@/lib/document-tools/image/image-resize";
import { canvasToEncodedBlob } from "@/lib/document-tools/image/image-transform";
import { injectDpiMetadata, triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { UploadZone } from "@/components/document-tools/UploadZone";
import { Download, Info } from "lucide-react";

export default function ConvertDpiTool() {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [detectedDpi, setDetectedDpi] = useState<number | null>(null);
  const [targetDpi, setTargetDpi] = useState<number>(300);
  const [mode, setMode] = useState<"metadata" | "resample">("metadata");
  const [printWidthIn, setPrintWidthIn] = useState<number>(4);
  const [printHeightIn, setPrintHeightIn] = useState<number>(6);
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState<boolean>(false);

  useEffect(() => {
    return () => releaseLoadedImage(image);
  }, [image]);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    try {
      const loaded = await loadImageFile(files[0], ["image/jpeg", "image/png"]);
      const meta = await readImageMetadata(files[0]);
      releaseLoadedImage(image);
      setImage(loaded);
      setDetectedDpi(meta.dpiX);
      const initDpi = meta.dpiX || 300;
      setPrintWidthIn(fromPixels(loaded.width, "in", initDpi));
      setPrintHeightIn(fromPixels(loaded.height, "in", initDpi));
      setFormat(loaded.mimeType === "image/png" ? "image/png" : "image/jpeg");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load image.");
    }
  };

  const outW =
    mode === "metadata" && image
      ? image.width
      : toPixels(printWidthIn, "in", targetDpi);
  const outH =
    mode === "metadata" && image
      ? image.height
      : toPixels(printHeightIn, "in", targetDpi);

  const physInW = fromPixels(outW, "in", targetDpi);
  const physInH = fromPixels(outH, "in", targetDpi);
  const physCmW = fromPixels(outW, "cm", targetDpi);
  const physCmH = fromPixels(outH, "cm", targetDpi);

  const handleExport = async () => {
    if (!image) return;
    setExporting(true);
    try {
      const canvas = renderToCanvas(image.bitmap, {
        targetWidth: outW,
        targetHeight: outH,
        backgroundColor: format === "image/jpeg" ? "#FFFFFF" : null,
      });
      const encoded = await canvasToEncodedBlob(canvas, format, 0.94);
      const withDpi = await injectDpiMetadata(encoded, targetDpi);
      const ext = format === "image/png" ? "png" : "jpg";
      const outName = `${image.name.replace(/\.[^.]+$/, "")}-${targetDpi}dpi.${ext}`;
      triggerBlobDownload(withDpi, outName);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept="image/jpeg,image/png"
        label="Upload JPG or PNG to inspect & change DPI"
        hint="Supports JPEG (JFIF APP0) and PNG (pHYs) DPI metadata."
        error={error}
      />

      {image && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="space-y-4">
            <div className="border border-black bg-secondary/40 p-3 font-mono text-xs space-y-1">
              <p>
                <strong>Source Pixels:</strong> {image.width} × {image.height} px ({formatBytes(image.originalSize)})
              </p>
              <p>
                <strong>Embedded DPI:</strong>{" "}
                {detectedDpi ? `${detectedDpi} DPI` : "Not embedded (browsers default to 72/96 DPI)"}
              </p>
            </div>

            <div className="border border-black bg-background p-3 space-y-3 font-mono text-xs">
              <span className="block font-bold uppercase">Processing Mode</span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setMode("metadata")}
                  className={`border border-black py-2 px-2 font-bold uppercase ${
                    mode === "metadata" ? "bg-black text-white" : "bg-background hover:bg-secondary"
                  }`}
                >
                  DPI Metadata Only
                </button>
                <button
                  type="button"
                  onClick={() => setMode("resample")}
                  className={`border border-black py-2 px-2 font-bold uppercase ${
                    mode === "resample" ? "bg-black text-white" : "bg-background hover:bg-secondary"
                  }`}
                >
                  Resample Pixels
                </button>
              </div>
              <p className="text-[10px] text-muted-foreground flex items-start gap-1.5">
                <Info size={13} className="shrink-0 mt-0.5" />
                <span>
                  Changing DPI metadata updates print header tags without altering pixel count or creating extra optical detail. Resample Pixels changes pixel dimensions to fit target print inches at the chosen DPI.
                </span>
              </p>
            </div>

            <div className="border border-black bg-background p-3 space-y-3 font-mono text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                    Target DPI
                  </label>
                  <input
                    type="number"
                    min={72}
                    max={2400}
                    value={targetDpi}
                    onChange={(e) => setTargetDpi(Math.max(72, Math.min(2400, parseInt(e.target.value, 10) || 300)))}
                    className="w-full border border-black bg-background px-2 py-1.5"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                    Output Format
                  </label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as OutputFormat)}
                    className="w-full border border-black bg-background px-2 py-1.5"
                  >
                    <option value="image/jpeg">JPG (JFIF DPI)</option>
                    <option value="image/png">PNG (pHYs DPI)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {[72, 96, 150, 200, 300, 600].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setTargetDpi(d)}
                    className={`border border-black px-2 py-1 text-[10px] font-bold ${
                      targetDpi === d ? "bg-accent text-black" : "bg-secondary/40"
                    }`}
                  >
                    {d} DPI
                  </button>
                ))}
              </div>

              {mode === "resample" && (
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-black/15">
                  <div>
                    <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                      Print Width (in)
                    </label>
                    <input
                      type="number"
                      min={0.5}
                      step={0.1}
                      value={printWidthIn}
                      onChange={(e) => {
                        const w = Math.max(0.5, parseFloat(e.target.value) || 1);
                        const ratio = image.height / image.width;
                        setPrintWidthIn(w);
                        setPrintHeightIn(Number((w * ratio).toFixed(2)));
                      }}
                      className="w-full border border-black bg-background px-2 py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                      Print Height (in)
                    </label>
                    <input
                      type="number"
                      min={0.5}
                      step={0.1}
                      value={printHeightIn}
                      onChange={(e) => {
                        const h = Math.max(0.5, parseFloat(e.target.value) || 1);
                        const ratio = image.width / image.height;
                        setPrintHeightIn(h);
                        setPrintWidthIn(Number((h * ratio).toFixed(2)));
                      }}
                      className="w-full border border-black bg-background px-2 py-1.5"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="border border-black bg-background p-4 space-y-4">
            <img
              src={image.previewUrl}
              alt="DPI preview"
              className="max-h-64 max-w-full mx-auto object-contain border border-black/20"
            />

            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="border border-black bg-secondary/40 p-2">
                <span className="block text-[9px] uppercase text-muted-foreground">Output Pixels</span>
                <strong>{outW} × {outH} px</strong>
              </div>
              <div className="border border-black bg-secondary/40 p-2">
                <span className="block text-[9px] uppercase text-muted-foreground">Print Size @ {targetDpi} DPI</span>
                <strong>{physInW} × {physInH} in ({physCmW} × {physCmH} cm)</strong>
              </div>
            </div>

            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleExport()}
              className="w-full border border-black bg-accent text-black font-mono text-xs font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-colors"
            >
              <Download size={15} />
              {exporting ? "Writing DPI Header..." : `Download ${targetDpi} DPI Image`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
