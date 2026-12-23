"use client";

import { useState } from "react";
import type { CompressionResult, LoadedImage } from "@/lib/document-tools/types";
import { formatBytes } from "@/lib/document-tools/image/image-dimensions";
import { Download, AlertTriangle, CheckCircle2 } from "lucide-react";

interface DownloadPanelProps {
  original: LoadedImage;
  result: CompressionResult | null;
  filename: string;
  onDownload: () => void;
  previewBg?: "white" | "checker";
}

export function DownloadPanel({
  original,
  result,
  filename,
  onDownload,
  previewBg = "white",
}: DownloadPanelProps) {
  const [compareMode, setCompareMode] = useState<"after" | "before">("after");

  if (!result) return null;

  return (
    <div className="border border-black bg-background p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/15 pb-3">
        <span className="font-mono text-xs font-bold uppercase flex items-center gap-1.5">
          {result.targetMet ? (
            <CheckCircle2 size={14} className="text-green-700" />
          ) : (
            <AlertTriangle size={14} className="text-amber-600" />
          )}
          Processed Output
        </span>

        <div className="flex border border-black font-mono text-[10px] font-bold uppercase">
          <button
            type="button"
            onClick={() => setCompareMode("after")}
            className={`px-2.5 py-1 ${
              compareMode === "after" ? "bg-black text-white" : "bg-background"
            }`}
          >
            After
          </button>
          <button
            type="button"
            onClick={() => setCompareMode("before")}
            className={`px-2.5 py-1 border-l border-black ${
              compareMode === "before" ? "bg-black text-white" : "bg-background"
            }`}
          >
            Before
          </button>
        </div>
      </div>

      <div
        className={`border border-black/30 p-4 flex items-center justify-center min-h-[180px] ${
          previewBg === "checker"
            ? "bg-[linear-gradient(45deg,#e5e7eb_25%,transparent_25%,transparent_75%,#e5e7eb_75%,#e5e7eb),linear-gradient(45deg,#e5e7eb_25%,transparent_25%,transparent_75%,#e5e7eb_75%,#e5e7eb)] bg-[length:16px_16px] bg-[position:0_0,8px_8px]"
            : "bg-white"
        }`}
      >
        <img
          src={compareMode === "after" ? result.url : original.previewUrl}
          alt={compareMode === "after" ? "Processed output preview" : "Original preview"}
          className="max-h-60 max-w-full object-contain border border-black/20"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-[11px]">
        <div className="border border-black bg-secondary/40 p-2">
          <span className="block text-[9px] uppercase text-muted-foreground">Original Size</span>
          <strong className="text-foreground">{formatBytes(original.originalSize)}</strong>
        </div>
        <div className="border border-black bg-secondary/40 p-2">
          <span className="block text-[9px] uppercase text-muted-foreground">Output Size</span>
          <strong className="text-foreground">{formatBytes(result.sizeBytes)}</strong>
        </div>
        <div className="border border-black bg-secondary/40 p-2">
          <span className="block text-[9px] uppercase text-muted-foreground">Compression</span>
          <strong className="text-foreground">{result.compressionRatio}%</strong>
        </div>
        <div className="border border-black bg-secondary/40 p-2">
          <span className="block text-[9px] uppercase text-muted-foreground">Dimensions</span>
          <strong className="text-foreground">
            {result.width} × {result.height}
          </strong>
        </div>
        <div className="border border-black bg-secondary/40 p-2">
          <span className="block text-[9px] uppercase text-muted-foreground">Est. Quality</span>
          <strong className="text-foreground">{Math.round(result.quality * 100)}%</strong>
        </div>
      </div>

      {result.warning && (
        <div
          role="alert"
          className="flex items-start gap-2 border border-black bg-amber-100 px-3 py-2 font-mono text-xs text-black"
        >
          <AlertTriangle size={14} className="shrink-0 mt-0.5" />
          <span>{result.warning}</span>
        </div>
      )}

      <button
        type="button"
        onClick={onDownload}
        className="w-full border border-black bg-accent text-black font-mono text-xs font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-colors"
      >
        <Download size={15} />
        Download {filename}
      </button>
    </div>
  );
}
