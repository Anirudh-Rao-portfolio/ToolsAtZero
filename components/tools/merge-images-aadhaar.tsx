"use client";

import { useEffect, useState, useCallback } from "react";
import type { LoadedImage } from "@/lib/document-tools/types";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import { formatBytes } from "@/lib/document-tools/image/image-dimensions";
import { canvasToEncodedBlob } from "@/lib/document-tools/image/image-transform";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { generateMultiImagePdf } from "@/lib/document-tools/pdf/pdf-generator";
import { UploadZone } from "@/components/document-tools/UploadZone";
import { ArrowLeftRight, Download, FileText, ShieldCheck } from "lucide-react";

type ExportFmt = "image/jpeg" | "image/png" | "application/pdf";

export default function MergeImagesAadhaarTool() {
  const [front, setFront] = useState<LoadedImage | null>(null);
  const [back, setBack] = useState<LoadedImage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [layout, setLayout] = useState<"vertical" | "horizontal">("vertical");
  const [useA4, setUseA4] = useState<boolean>(false);
  const [spacing, setSpacing] = useState<number>(24);
  const [margin, setMargin] = useState<number>(32);
  const [targetWidth, setTargetWidth] = useState<number>(1200);
  const [exportFormat, setExportFormat] = useState<ExportFmt>("image/jpeg");

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [outputMeta, setOutputMeta] = useState<{ w: number; h: number; size: number } | null>(null);

  useEffect(() => {
    return () => releaseLoadedImage(front);
  }, [front]);

  useEffect(() => {
    return () => releaseLoadedImage(back);
  }, [back]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleUpload = async (side: "front" | "back", files: File[]) => {
    setError(null);
    try {
      const loaded = await loadImageFile(files[0], ["image/jpeg", "image/png", "image/webp"]);
      if (side === "front") {
        releaseLoadedImage(front);
        setFront(loaded);
      } else {
        releaseLoadedImage(back);
        setBack(loaded);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load image.");
    }
  };

  const handleSwap = () => {
    const f = front;
    const b = back;
    setFront(b);
    setBack(f);
  };

  const renderComposition = useCallback((): HTMLCanvasElement | null => {
    if (!front || !back) return null;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    if (useA4) {
      // A4 at 150 DPI = 1240 x 1754 px
      canvas.width = 1240;
      canvas.height = 1754;
    } else if (layout === "vertical") {
      const innerW = Math.max(400, targetWidth - margin * 2);
      const fh = Math.round((front.height / front.width) * innerW);
      const bh = Math.round((back.height / back.width) * innerW);
      canvas.width = targetWidth;
      canvas.height = margin * 2 + fh + spacing + bh;
    } else {
      const eachW = Math.max(300, Math.round((targetWidth - margin * 2 - spacing) / 2));
      const fh = Math.round((front.height / front.width) * eachW);
      const bh = Math.round((back.height / back.width) * eachW);
      canvas.width = targetWidth;
      canvas.height = margin * 2 + Math.max(fh, bh);
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const availW = canvas.width - margin * 2;
    const availH = canvas.height - margin * 2;

    if (layout === "vertical") {
      const maxSlotH = useA4 ? (availH - spacing) / 2 : Number.MAX_SAFE_INTEGER;
      const fScale = Math.min(availW / front.width, maxSlotH / front.height);
      const bScale = Math.min(availW / back.width, maxSlotH / back.height);
      const fw = Math.round(front.width * fScale);
      const fh = Math.round(front.height * fScale);
      const bw = Math.round(back.width * bScale);
      const bh = Math.round(back.height * bScale);

      const fx = Math.round((canvas.width - fw) / 2);
      const bx = Math.round((canvas.width - bw) / 2);
      ctx.drawImage(front.bitmap, fx, margin, fw, fh);
      ctx.drawImage(back.bitmap, bx, margin + fh + spacing, bw, bh);
    } else {
      const slotW = (availW - spacing) / 2;
      const fScale = Math.min(slotW / front.width, availH / front.height);
      const bScale = Math.min(slotW / back.width, availH / back.height);
      const fw = Math.round(front.width * fScale);
      const fh = Math.round(front.height * fScale);
      const bw = Math.round(back.width * bScale);
      const bh = Math.round(back.height * bScale);

      ctx.drawImage(front.bitmap, margin, margin, fw, fh);
      ctx.drawImage(back.bitmap, margin + slotW + spacing, margin, bw, bh);
    }

    return canvas;
  }, [front, back, layout, useA4, spacing, margin, targetWidth]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      const canvas = renderComposition();
      if (!canvas) return;
      const mime = exportFormat === "image/png" ? "image/png" : "image/jpeg";
      const blob = await canvasToEncodedBlob(canvas, mime, 0.92);
      const url = URL.createObjectURL(blob);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setOutputMeta({ w: canvas.width, h: canvas.height, size: blob.size });
    }, 120);
    return () => clearTimeout(timer);
  }, [renderComposition, exportFormat]);

  const handleDownload = async () => {
    const canvas = renderComposition();
    if (!canvas) return;

    if (exportFormat === "application/pdf") {
      const jpgBlob = await canvasToEncodedBlob(canvas, "image/jpeg", 0.94);
      const bytes = new Uint8Array(await jpgBlob.arrayBuffer());
      const pdfBytes = await generateMultiImagePdf({
        items: [{ bytes, mime: "image/jpeg" }],
        paperSize: useA4 ? "a4" : "fit",
        orientation: "portrait",
        marginMm: 8,
        mode: "one-per-page",
      });
      triggerBlobDownload(
        new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" }),
        "aadhaar-front-back.pdf"
      );
      return;
    }

    const blob = await canvasToEncodedBlob(canvas, exportFormat, 0.92);
    const ext = exportFormat === "image/png" ? "png" : "jpg";
    triggerBlobDownload(blob, `aadhaar-front-back.${ext}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-2 border border-black bg-secondary/50 p-3 font-mono text-xs">
        <ShieldCheck size={16} className="text-green-700 shrink-0 mt-0.5" />
        <span>
          Your Aadhaar / ID scans are processed 100% locally in your browser and never uploaded or stored. This is a layout utility only, not an Aadhaar verification service.
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <span className="block font-mono text-xs font-bold uppercase">1. Front Side</span>
          <UploadZone
            onFilesSelected={(f) => void handleUpload("front", f)}
            accept="image/jpeg,image/png,image/webp"
            label={front ? `Loaded: ${front.name}` : "Upload Front Image"}
            hint="JPG, PNG, or WebP"
            error={null}
          />
        </div>

        <div className="space-y-2">
          <span className="block font-mono text-xs font-bold uppercase">2. Back Side</span>
          <UploadZone
            onFilesSelected={(f) => void handleUpload("back", f)}
            accept="image/jpeg,image/png,image/webp"
            label={back ? `Loaded: ${back.name}` : "Upload Back Image"}
            hint="JPG, PNG, or WebP"
            error={error}
          />
        </div>
      </div>

      {front && back && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 border border-black bg-background p-4 space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase">Layout Options</span>
              <button
                type="button"
                onClick={handleSwap}
                className="border border-black bg-secondary px-2 py-1 text-[10px] font-bold uppercase inline-flex items-center gap-1 hover:bg-accent"
              >
                <ArrowLeftRight size={12} /> Swap Front/Back
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => setLayout("vertical")}
                className={`border border-black py-1.5 font-bold uppercase ${
                  layout === "vertical" ? "bg-black text-white" : "bg-background"
                }`}
              >
                Vertical (Top/Bottom)
              </button>
              <button
                type="button"
                onClick={() => setLayout("horizontal")}
                className={`border border-black py-1.5 font-bold uppercase ${
                  layout === "horizontal" ? "bg-black text-white" : "bg-background"
                }`}
              >
                Horizontal (Side-by-Side)
              </button>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={useA4}
                onChange={(e) => setUseA4(e.target.checked)}
                className="accent-black"
              />
              <span>Fit onto A4 Print Page</span>
            </label>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              {!useA4 && (
                <div>
                  <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                    Width (px)
                  </label>
                  <input
                    type="number"
                    min={500}
                    max={3000}
                    value={targetWidth}
                    onChange={(e) => setTargetWidth(Math.max(500, Math.min(3000, parseInt(e.target.value, 10) || 1200)))}
                    className="w-full border border-black bg-background px-2 py-1"
                  />
                </div>
              )}
              <div>
                <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                  Spacing (px)
                </label>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={spacing}
                  onChange={(e) => setSpacing(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full border border-black bg-background px-2 py-1"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                  Margins (px)
                </label>
                <input
                  type="number"
                  min={0}
                  max={120}
                  value={margin}
                  onChange={(e) => setMargin(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full border border-black bg-background px-2 py-1"
                />
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-black/15">
              <span className="block font-bold uppercase text-[11px]">Export Format</span>
              <div className="grid grid-cols-3 gap-2 text-[11px]">
                {(
                  [
                    { label: "JPG", val: "image/jpeg" },
                    { label: "PNG", val: "image/png" },
                    { label: "PDF", val: "application/pdf" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.val}
                    type="button"
                    onClick={() => setExportFormat(f.val)}
                    className={`border border-black py-1.5 font-bold ${
                      exportFormat === f.val ? "bg-black text-white" : "bg-background"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 border border-black bg-background p-4 space-y-4">
            <div className="flex items-center justify-between font-mono text-xs border-b border-black/15 pb-2">
              <span className="font-bold uppercase">Combined Preview</span>
              {outputMeta && (
                <span className="text-muted-foreground">
                  {outputMeta.w} × {outputMeta.h} px · {formatBytes(outputMeta.size)}
                </span>
              )}
            </div>

            {previewUrl && (
              <div className="border border-black/20 bg-secondary/30 p-3 flex justify-center">
                <img
                  src={previewUrl}
                  alt="Merged Aadhaar front and back preview"
                  className="max-h-[420px] max-w-full object-contain border border-black/20"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleDownload()}
              className="w-full border border-black bg-accent text-black font-mono text-xs font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-colors"
            >
              {exportFormat === "application/pdf" ? <FileText size={15} /> : <Download size={15} />}
              Download Combined {exportFormat === "application/pdf" ? "PDF" : exportFormat.replace("image/", "").toUpperCase()}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
