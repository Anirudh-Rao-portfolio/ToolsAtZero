"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { LoadedImage } from "@/lib/document-tools/types";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import { formatBytes } from "@/lib/document-tools/image/image-dimensions";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import {
  generateMultiImagePdf,
  type PageOrientation,
} from "@/lib/document-tools/pdf/pdf-generator";
import { UploadZone } from "@/components/document-tools/UploadZone";
import {
  ArrowUp,
  ArrowDown,
  Trash2,
  Download,
  FileText,
  GripVertical,
} from "lucide-react";

const MAX_IMAGES = 30;
const MAX_CANVAS_DIM = 8000;

interface MergerItem {
  id: string;
  image: LoadedImage;
  scalePercent: number; // 25 to 100
}

type LayoutMode = "vertical" | "horizontal" | "grid";
type AlignMode = "start" | "center" | "end";
type ExportFormat = "image/jpeg" | "image/png" | "image/webp" | "application/pdf";

export default function ImageMergerTool() {
  const [items, setItems] = useState<MergerItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [layout, setLayout] = useState<LayoutMode>("vertical");
  const [columns, setColumns] = useState<number>(2);
  const [spacing, setSpacing] = useState<number>(16);
  const [padding, setPadding] = useState<number>(20);
  const [backgroundColor, setBackgroundColor] = useState<string>("#FFFFFF");
  const [alignment, setAlignment] = useState<AlignMode>("center");
  const [showNumbers, setShowNumbers] = useState<boolean>(false);

  const [exportFormat, setExportFormat] = useState<ExportFormat>("image/jpeg");
  const [pdfPaper, setPdfPaper] = useState<"a4" | "letter" | "fit">("a4");
  const [pdfOrientation, setPdfOrientation] = useState<PageOrientation>("portrait");
  const [pdfMarginMm, setPdfMarginMm] = useState<number>(10);
  const [pdfMode, setPdfMode] = useState<"one-per-page" | "grid">("one-per-page");

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [outputInfo, setOutputInfo] = useState<{ w: number; h: number; size: number } | null>(null);
  const [rendering, setRendering] = useState<boolean>(false);
  const dragIndexRef = useRef<number | null>(null);
  const itemsRef = useRef<MergerItem[]>([]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((it) => releaseLoadedImage(it.image));
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    if (items.length + files.length > MAX_IMAGES) {
      setError(`Maximum ${MAX_IMAGES} images allowed at once to protect browser memory.`);
      return;
    }

    const added: MergerItem[] = [];
    for (const file of files) {
      try {
        const loaded = await loadImageFile(file, ["image/jpeg", "image/png", "image/webp"]);
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          image: loaded,
          scalePercent: 100,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : `Failed to load ${file.name}`);
      }
    }
    if (added.length > 0) {
      setItems((prev) => [...prev, ...added]);
    }
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((it) => it.id === id);
      if (target) releaseLoadedImage(target.image);
      return prev.filter((it) => it.id !== id);
    });
  };

  const moveItem = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
  };

  const renderMergedCanvas = useCallback((): HTMLCanvasElement | null => {
    if (items.length === 0) return null;

    const scaled = items.map((it) => {
      const f = it.scalePercent / 100;
      return {
        item: it,
        w: Math.max(1, Math.round(it.image.width * f)),
        h: Math.max(1, Math.round(it.image.height * f)),
      };
    });

    let totalW = 0;
    let totalH = 0;

    if (layout === "vertical") {
      totalW = Math.max(...scaled.map((s) => s.w)) + padding * 2;
      totalH = scaled.reduce((sum, s) => sum + s.h, 0) + spacing * (scaled.length - 1) + padding * 2;
    } else if (layout === "horizontal") {
      totalW = scaled.reduce((sum, s) => sum + s.w, 0) + spacing * (scaled.length - 1) + padding * 2;
      totalH = Math.max(...scaled.map((s) => s.h)) + padding * 2;
    } else {
      const cols = Math.max(1, columns);
      const cellW = Math.max(...scaled.map((s) => s.w));
      const cellH = Math.max(...scaled.map((s) => s.h));
      const rows = Math.ceil(scaled.length / cols);
      totalW = cols * cellW + spacing * (cols - 1) + padding * 2;
      totalH = rows * cellH + spacing * (rows - 1) + padding * 2;
    }

    // Clamp to safe canvas dimensions while preserving aspect ratio
    const downscale = Math.min(1, MAX_CANVAS_DIM / Math.max(totalW, totalH));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(totalW * downscale));
    canvas.height = Math.max(1, Math.round(totalH * downscale));

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(downscale, downscale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const drawBadge = (num: number, x: number, y: number) => {
      if (!showNumbers) return;
      ctx.save();
      ctx.fillStyle = "#000000";
      ctx.fillRect(x + 8, y + 8, 28, 24);
      ctx.fillStyle = "#E6FF00";
      ctx.font = "bold 14px monospace";
      ctx.fillText(String(num), x + 16, y + 25);
      ctx.restore();
    };

    if (layout === "vertical") {
      const innerW = totalW - padding * 2;
      let curY = padding;
      scaled.forEach((s, idx) => {
        const x =
          alignment === "start"
            ? padding
            : alignment === "end"
              ? padding + (innerW - s.w)
              : padding + (innerW - s.w) / 2;
        ctx.drawImage(s.item.image.bitmap, x, curY, s.w, s.h);
        drawBadge(idx + 1, x, curY);
        curY += s.h + spacing;
      });
    } else if (layout === "horizontal") {
      const innerH = totalH - padding * 2;
      let curX = padding;
      scaled.forEach((s, idx) => {
        const y =
          alignment === "start"
            ? padding
            : alignment === "end"
              ? padding + (innerH - s.h)
              : padding + (innerH - s.h) / 2;
        ctx.drawImage(s.item.image.bitmap, curX, y, s.w, s.h);
        drawBadge(idx + 1, curX, y);
        curX += s.w + spacing;
      });
    } else {
      const cols = Math.max(1, columns);
      const cellW = Math.max(...scaled.map((s) => s.w));
      const cellH = Math.max(...scaled.map((s) => s.h));
      scaled.forEach((s, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cellX = padding + col * (cellW + spacing);
        const cellY = padding + row * (cellH + spacing);
        const x =
          alignment === "start"
            ? cellX
            : alignment === "end"
              ? cellX + (cellW - s.w)
              : cellX + (cellW - s.w) / 2;
        const y =
          alignment === "start"
            ? cellY
            : alignment === "end"
              ? cellY + (cellH - s.h)
              : cellY + (cellH - s.h) / 2;
        ctx.drawImage(s.item.image.bitmap, x, y, s.w, s.h);
        drawBadge(idx + 1, x, y);
      });
    }

    return canvas;
  }, [items, layout, columns, spacing, padding, backgroundColor, alignment, showNumbers]);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (items.length === 0) {
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return null;
        });
        setOutputInfo(null);
        return;
      }
      setRendering(true);
      try {
        const canvas = renderMergedCanvas();
        if (!canvas) return;
        const previewMime =
          exportFormat === "application/pdf" ? "image/jpeg" : exportFormat;
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, previewMime, 0.9)
        );
        if (blob) {
          const url = URL.createObjectURL(blob);
          setPreviewUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return url;
          });
          setOutputInfo({ w: canvas.width, h: canvas.height, size: blob.size });
        }
      } finally {
        setRendering(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [items, renderMergedCanvas, exportFormat]);

  const handleDownload = async () => {
    if (items.length === 0) return;

    if (exportFormat === "application/pdf") {
      setRendering(true);
      try {
        const pdfItems = await Promise.all(
          items.map(async (it, i) => {
            const c = document.createElement("canvas");
            c.width = Math.max(1, Math.round((it.image.width * it.scalePercent) / 100));
            c.height = Math.max(1, Math.round((it.image.height * it.scalePercent) / 100));
            const ctx = c.getContext("2d");
            if (ctx) {
              ctx.fillStyle = backgroundColor;
              ctx.fillRect(0, 0, c.width, c.height);
              ctx.drawImage(it.image.bitmap, 0, 0, c.width, c.height);
            }
            const mime: "image/jpeg" | "image/png" =
              it.image.mimeType === "image/png" ? "image/png" : "image/jpeg";
            const blob = await new Promise<Blob | null>((r) => c.toBlob(r, mime, 0.92));
            const bytes = blob ? new Uint8Array(await blob.arrayBuffer()) : new Uint8Array();
            return { bytes, mime, label: String(i + 1) };
          })
        );

        const pdfBytes = await generateMultiImagePdf({
          items: pdfItems,
          paperSize: pdfPaper,
          orientation: pdfOrientation,
          marginMm: pdfMarginMm,
          mode: pdfMode,
          columns,
          spacingMm: Math.round(spacing / 3),
          showNumbers,
        });

        triggerBlobDownload(
          new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" }),
          `merged-images-${items.length}.pdf`
        );
      } finally {
        setRendering(false);
      }
      return;
    }

    const canvas = renderMergedCanvas();
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((r) =>
      canvas.toBlob(r, exportFormat, 0.92)
    );
    if (blob) {
      const ext = exportFormat.replace("image/", "").replace("jpeg", "jpg");
      triggerBlobDownload(blob, `merged-${layout}-${items.length}.${ext}`);
    }
  };

  return (
    <div className="space-y-6">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept="image/jpeg,image/png,image/webp"
        multiple
        label="Upload multiple images to merge"
        hint={`Supports JPG, PNG, WebP. Up to ${MAX_IMAGES} images, drag to reorder.`}
        error={error}
      />

      {items.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Queue & Controls */}
          <div className="lg:col-span-5 space-y-4">
            <div className="border border-black bg-background p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase">
                  Images ({items.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    items.forEach((it) => releaseLoadedImage(it.image));
                    setItems([]);
                  }}
                  className="font-mono text-[10px] uppercase underline text-destructive"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {items.map((it, idx) => (
                  <div
                    key={it.id}
                    draggable
                    onDragStart={() => {
                      dragIndexRef.current = idx;
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndexRef.current === null || dragIndexRef.current === idx) return;
                      const from = dragIndexRef.current;
                      dragIndexRef.current = null;
                      setItems((prev) => {
                        const copy = [...prev];
                        const [moved] = copy.splice(from, 1);
                        copy.splice(idx, 0, moved);
                        return copy;
                      });
                    }}
                    className="border border-black bg-secondary/40 p-2 flex items-center gap-2 font-mono text-[11px]"
                  >
                    <GripVertical size={14} className="hidden sm:block text-muted-foreground shrink-0 cursor-grab" aria-hidden="true" />
                    <img
                      src={it.image.previewUrl}
                      alt={it.image.name}
                      className="w-10 h-10 object-cover border border-black/30 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{it.image.name}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {it.image.width}×{it.image.height} · Scale {it.scalePercent}%
                      </p>
                      <input
                        type="range"
                        min={25}
                        max={100}
                        step={5}
                        value={it.scalePercent}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          setItems((prev) =>
                            prev.map((p) => (p.id === it.id ? { ...p, scalePercent: val } : p))
                          );
                        }}
                        aria-label={`Scale ${it.image.name}`}
                        className="w-full accent-black h-1.5"
                      />
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move ${it.image.name} up`}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-black bg-background disabled:opacity-30"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === items.length - 1}
                        aria-label={`Move ${it.image.name} down`}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-black bg-background disabled:opacity-30"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(it.id)}
                        aria-label={`Remove ${it.image.name}`}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-black bg-background text-destructive hover:bg-destructive hover:text-white"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Layout Settings */}
            <div className="border border-black bg-background p-3 space-y-3 font-mono text-xs">
              <span className="block font-bold uppercase">Layout & Spacing</span>

              <div className="grid grid-cols-3 gap-2 text-[11px]">
                {(["vertical", "horizontal", "grid"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setLayout(m)}
                    className={`border border-black py-1.5 uppercase font-bold ${
                      layout === m ? "bg-black text-white" : "bg-background hover:bg-secondary"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                {layout === "grid" && (
                  <div>
                    <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                      Columns
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={columns}
                      onChange={(e) => setColumns(Math.max(1, Math.min(6, parseInt(e.target.value, 10) || 2)))}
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
                    Padding (px)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={padding}
                    onChange={(e) => setPadding(Math.max(0, parseInt(e.target.value, 10) || 0))}
                    className="w-full border border-black bg-background px-2 py-1"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                    Alignment
                  </label>
                  <select
                    value={alignment}
                    onChange={(e) => setAlignment(e.target.value as AlignMode)}
                    className="w-full border border-black bg-background px-2 py-1"
                  >
                    <option value="start">Start</option>
                    <option value="center">Center</option>
                    <option value="end">End</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showNumbers}
                    onChange={(e) => setShowNumbers(e.target.checked)}
                    className="accent-black"
                  />
                  <span>Number images</span>
                </label>

                <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer">
                  <span>BG</span>
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                    className="w-6 h-6 border border-black p-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* Export Options */}
            <div className="border border-black bg-background p-3 space-y-3 font-mono text-xs">
              <span className="block font-bold uppercase">Export Format</span>
              <div className="grid grid-cols-4 gap-1.5 text-[11px]">
                {(
                  [
                    { label: "JPG", val: "image/jpeg" },
                    { label: "PNG", val: "image/png" },
                    { label: "WebP", val: "image/webp" },
                    { label: "PDF", val: "application/pdf" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.val}
                    type="button"
                    onClick={() => setExportFormat(f.val)}
                    className={`border border-black py-1.5 font-bold ${
                      exportFormat === f.val ? "bg-black text-white" : "bg-background hover:bg-secondary"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {exportFormat === "application/pdf" && (
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/15 text-[11px]">
                  <div>
                    <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                      Page Size
                    </label>
                    <select
                      value={pdfPaper}
                      onChange={(e) => setPdfPaper(e.target.value as "a4" | "letter" | "fit")}
                      className="w-full border border-black bg-background px-2 py-1"
                    >
                      <option value="a4">A4</option>
                      <option value="letter">Letter</option>
                      <option value="fit">Fit Image</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                      PDF Layout
                    </label>
                    <select
                      value={pdfMode}
                      onChange={(e) => setPdfMode(e.target.value as "one-per-page" | "grid")}
                      className="w-full border border-black bg-background px-2 py-1"
                    >
                      <option value="one-per-page">Multi-Page (1/page)</option>
                      <option value="grid">Grid Sheet</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                      Orientation
                    </label>
                    <select
                      value={pdfOrientation}
                      onChange={(e) => setPdfOrientation(e.target.value as PageOrientation)}
                      className="w-full border border-black bg-background px-2 py-1"
                    >
                      <option value="portrait">Portrait</option>
                      <option value="landscape">Landscape</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                      Margin (mm)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={pdfMarginMm}
                      onChange={(e) => setPdfMarginMm(Math.max(0, parseInt(e.target.value, 10) || 0))}
                      className="w-full border border-black bg-background px-2 py-1"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Preview & Download */}
          <div className="lg:col-span-7 border border-black bg-background p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-black/15 pb-2 font-mono text-xs">
              <span className="font-bold uppercase">Composition Preview</span>
              {outputInfo && (
                <span className="text-muted-foreground">
                  {outputInfo.w} × {outputInfo.h} px · {formatBytes(outputInfo.size)}
                </span>
              )}
            </div>

            <div className="border border-black/20 bg-secondary/30 p-3 flex items-center justify-center min-h-[260px]">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Merged composition preview"
                  className="max-h-[460px] max-w-full object-contain border border-black/20"
                />
              ) : (
                <span className="font-mono text-xs text-muted-foreground">Rendering...</span>
              )}
            </div>

            <button
              type="button"
              disabled={rendering}
              onClick={() => void handleDownload()}
              className="w-full border border-black bg-accent text-black font-mono text-xs font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-colors disabled:opacity-50"
            >
              {exportFormat === "application/pdf" ? <FileText size={15} /> : <Download size={15} />}
              {rendering
                ? "Generating..."
                : `Download Merged ${exportFormat === "application/pdf" ? "PDF" : exportFormat.replace("image/", "").toUpperCase()}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
