"use client";

import { useEffect, useRef, useState } from "react";
import type { LoadedImage, OutputFormat } from "@/lib/document-tools/types";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import { canvasToEncodedBlob } from "@/lib/document-tools/image/image-transform";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { UploadZone } from "@/components/document-tools/UploadZone";
import { Download, Move } from "lucide-react";

export default function AddNameDateTool() {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [nameText, setNameText] = useState<string>("");
  const [dateText, setDateText] = useState<string>("");
  const [fontFamily, setFontFamily] = useState<string>("Arial, sans-serif");
  const [fontSize, setFontSize] = useState<number>(28);
  const [fontColor, setFontColor] = useState<string>("#000000");
  const [bgStrip, setBgStrip] = useState<boolean>(true);
  const [bgColor, setBgColor] = useState<string>("#FFFFFF");
  const [textShadow, setTextShadow] = useState<boolean>(false);
  const [align, setAlign] = useState<"left" | "center" | "right">("center");
  const [posXPercent, setPosXPercent] = useState<number>(50);
  const [posYPercent, setPosYPercent] = useState<number>(92);
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draggingRef = useRef<boolean>(false);

  useEffect(() => {
    return () => releaseLoadedImage(image);
  }, [image]);

  const drawComposition = (targetCanvas: HTMLCanvasElement, img: LoadedImage) => {
    targetCanvas.width = img.width;
    targetCanvas.height = img.height;
    const ctx = targetCanvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(img.bitmap, 0, 0);

    const lines = [nameText.trim(), dateText.trim()].filter(Boolean);
    if (lines.length === 0) return;

    const scaledFont = Math.max(12, Math.round((fontSize * img.width) / 500));
    const lineHeight = Math.round(scaledFont * 1.25);
    const boxHeight = lines.length * lineHeight + Math.round(scaledFont * 0.6);

    const anchorY = Math.round((posYPercent / 100) * img.height);
    const topY = Math.max(0, Math.min(img.height - boxHeight, anchorY - boxHeight / 2));

    if (bgStrip) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, topY, img.width, boxHeight);
    }

    ctx.save();
    ctx.font = `bold ${scaledFont}px ${fontFamily}`;
    ctx.fillStyle = fontColor;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";

    if (textShadow) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
    }

    const x =
      align === "left"
        ? Math.round(img.width * 0.05)
        : align === "right"
          ? Math.round(img.width * 0.95)
          : Math.round((posXPercent / 100) * img.width);

    lines.forEach((line, idx) => {
      const y = topY + Math.round(scaledFont * 0.3) + lineHeight * (idx + 0.5);
      ctx.fillText(line, x, y);
    });
    ctx.restore();
  };

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    drawComposition(canvasRef.current, image);
  });

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    try {
      const loaded = await loadImageFile(files[0], ["image/jpeg", "image/png", "image/webp"]);
      releaseLoadedImage(image);
      setImage(loaded);
      setFormat(loaded.mimeType === "image/png" ? "image/png" : "image/jpeg");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load image.");
    }
  };

  const updatePointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const xPct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100));
    setPosXPercent(Math.round(xPct));
    setPosYPercent(Math.round(yPct));
  };

  const handleDownload = async () => {
    if (!image) return;
    const exportCanvas = document.createElement("canvas");
    drawComposition(exportCanvas, image);
    const blob = await canvasToEncodedBlob(exportCanvas, format, 0.93);
    const ext = format === "image/png" ? "png" : "jpg";
    triggerBlobDownload(blob, `${image.name.replace(/\.[^.]+$/, "")}-named.${ext}`);
  };

  return (
    <div className="space-y-6">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept="image/jpeg,image/png,image/webp"
        label="Upload photograph to add Name & Date"
        hint="Supports JPG, PNG, WebP. Drag on the preview to position text."
        error={error}
      />

      {image && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="space-y-4">
            <div className="border border-black bg-background p-3 space-y-3 font-mono text-xs">
              <span className="block font-bold uppercase">Text Content</span>
              <div>
                <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                  Name (optional)
                </label>
                <input
                  type="text"
                  placeholder="Enter full name"
                  value={nameText}
                  onChange={(e) => setNameText(e.target.value)}
                  className="w-full border border-black bg-background px-2.5 py-1.5"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                  Date (optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 23-12-2026"
                  value={dateText}
                  onChange={(e) => setDateText(e.target.value)}
                  className="w-full border border-black bg-background px-2.5 py-1.5"
                />
              </div>
              {(nameText || dateText) && (
                <button
                  type="button"
                  onClick={() => {
                    setNameText("");
                    setDateText("");
                  }}
                  className="text-[10px] uppercase underline text-destructive"
                >
                  Clear Text
                </button>
              )}
            </div>

            <div className="border border-black bg-background p-3 space-y-3 font-mono text-xs">
              <span className="block font-bold uppercase">Typography & Style</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                    Font
                  </label>
                  <select
                    value={fontFamily}
                    onChange={(e) => setFontFamily(e.target.value)}
                    className="w-full border border-black bg-background px-2 py-1.5"
                  >
                    <option value="Arial, sans-serif">Arial / Sans</option>
                    <option value="Georgia, serif">Georgia / Serif</option>
                    <option value="monospace">Monospace</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                    Alignment
                  </label>
                  <select
                    value={align}
                    onChange={(e) => setAlign(e.target.value as "left" | "center" | "right")}
                    className="w-full border border-black bg-background px-2 py-1.5"
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="uppercase text-muted-foreground">Font Size</span>
                  <span className="font-bold">{fontSize}</span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={64}
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                  className="w-full accent-black"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <span>Text Color</span>
                  <input
                    type="color"
                    value={fontColor}
                    onChange={(e) => setFontColor(e.target.value)}
                    className="w-6 h-6 border border-black p-0 cursor-pointer"
                  />
                </label>

                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bgStrip}
                    onChange={(e) => setBgStrip(e.target.checked)}
                    className="accent-black"
                  />
                  <span>Background Strip</span>
                </label>

                {bgStrip && (
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    aria-label="Strip background color"
                    className="w-6 h-6 border border-black p-0 cursor-pointer"
                  />
                )}

                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={textShadow}
                    onChange={(e) => setTextShadow(e.target.checked)}
                    className="accent-black"
                  />
                  <span>Shadow</span>
                </label>
              </div>
            </div>
          </div>

          <div className="border border-black bg-background p-4 space-y-4">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="font-bold uppercase inline-flex items-center gap-1">
                <Move size={13} /> Drag or tap preview to position
              </span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as OutputFormat)}
                className="border border-black bg-background px-2 py-1 text-xs"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
              </select>
            </div>

            <div className="border border-black/20 bg-secondary/40 p-2 flex justify-center">
              <canvas
                ref={canvasRef}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  draggingRef.current = true;
                  updatePointerPos(e);
                }}
                onPointerMove={(e) => {
                  if (draggingRef.current) updatePointerPos(e);
                }}
                onPointerUp={() => {
                  draggingRef.current = false;
                }}
                className="max-h-[420px] max-w-full object-contain cursor-crosshair touch-none"
              />
            </div>

            <button
              type="button"
              onClick={() => void handleDownload()}
              className="w-full border border-black bg-accent text-black font-mono text-xs font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-colors"
            >
              <Download size={15} />
              Download {format === "image/png" ? "PNG" : "JPG"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
