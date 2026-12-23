"use client";

import { useState } from "react";
import type { CompressionResult } from "@/lib/document-tools/types";
import {
  generatePrintSheetPdf,
  type PaperSizeKey,
} from "@/lib/document-tools/pdf/pdf-generator";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { Printer, FileText, Image as ImageIcon } from "lucide-react";

interface PrintSheetGeneratorProps {
  result: CompressionResult | null;
  photoWidthMm: number;
  photoHeightMm: number;
}

export function PrintSheetGenerator({
  result,
  photoWidthMm,
  photoHeightMm,
}: PrintSheetGeneratorProps) {
  const [paperSize, setPaperSize] = useState<PaperSizeKey>("a4");
  const [copies, setCopies] = useState<number>(8);
  const [spacingMm, setSpacingMm] = useState<number>(4);
  const [generating, setGenerating] = useState<boolean>(false);

  if (!result) return null;

  const handleDownloadPdf = async () => {
    setGenerating(true);
    try {
      const buf = new Uint8Array(await result.blob.arrayBuffer());
      const mime = result.blob.type === "image/png" ? "image/png" : "image/jpeg";
      const pdfBytes = await generatePrintSheetPdf({
        photoBytes: buf,
        photoMime: mime,
        photoWidthMm,
        photoHeightMm,
        copies,
        spacingMm,
        paperSize,
      });
      const pdfBlob = new Blob([pdfBytes as unknown as BlobPart], { type: "application/pdf" });
      triggerBlobDownload(pdfBlob, `passport-sheet-${paperSize}-${copies}copies.pdf`);
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadJpeg = async () => {
    setGenerating(true);
    try {
      // Render at 300 DPI for crisp print JPEG
      const dpi = 300;
      const mmToPx = (mm: number) => Math.round((mm * dpi) / 25.4);
      const paperMm: Record<PaperSizeKey, [number, number]> = {
        a4: [210, 297],
        letter: [215.9, 279.4],
        "4x6": [101.6, 152.4],
      };
      const [pwMm, phMm] = paperMm[paperSize];
      const canvas = document.createElement("canvas");
      canvas.width = mmToPx(pwMm);
      canvas.height = mmToPx(phMm);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const bitmap = await createImageBitmap(result.blob);
      const marginPx = mmToPx(10);
      const gapPx = mmToPx(spacingMm);
      const itemW = mmToPx(photoWidthMm);
      const itemH = mmToPx(photoHeightMm);

      const cols = Math.max(1, Math.floor((canvas.width - marginPx * 2 + gapPx) / (itemW + gapPx)));
      const rows = Math.max(1, Math.floor((canvas.height - marginPx * 2 + gapPx) / (itemH + gapPx)));
      const maxOnSheet = Math.min(copies, cols * rows);

      for (let i = 0; i < maxOnSheet; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = marginPx + col * (itemW + gapPx);
        const y = marginPx + row * (itemH + gapPx);
        ctx.drawImage(bitmap, x, y, itemW, itemH);
        ctx.strokeStyle = "#CCCCCC";
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, itemW, itemH);
      }
      bitmap.close();

      const sheetBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.95)
      );
      if (sheetBlob) {
        triggerBlobDownload(sheetBlob, `passport-sheet-${paperSize}-${maxOnSheet}copies.jpg`);
      }
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="border border-black bg-secondary/40 p-4 space-y-4">
      <div className="flex items-center justify-between border-b border-black/15 pb-2">
        <span className="font-mono text-xs font-bold uppercase flex items-center gap-1.5">
          <Printer size={14} /> Printable Sheet Generator
        </span>
        <span className="font-mono text-[10px] text-muted-foreground">
          {photoWidthMm.toFixed(1)} × {photoHeightMm.toFixed(1)} mm per photo
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
        <div>
          <label className="block text-[10px] uppercase text-muted-foreground mb-1">
            Paper Size
          </label>
          <select
            value={paperSize}
            onChange={(e) => setPaperSize(e.target.value as PaperSizeKey)}
            className="w-full border border-black bg-background px-2 py-1.5"
          >
            <option value="a4">A4 (210 × 297 mm)</option>
            <option value="letter">US Letter (8.5 × 11 in)</option>
            <option value="4x6">4 × 6 Photo Paper</option>
          </select>
        </div>

        <div>
          <label className="block text-[10px] uppercase text-muted-foreground mb-1">
            Number of Copies
          </label>
          <input
            type="number"
            min={1}
            max={60}
            value={copies}
            onChange={(e) => setCopies(Math.max(1, Math.min(60, parseInt(e.target.value, 10) || 1)))}
            className="w-full border border-black bg-background px-2 py-1.5"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase text-muted-foreground mb-1">
            Spacing (mm)
          </label>
          <input
            type="number"
            min={0}
            max={20}
            value={spacingMm}
            onChange={(e) => setSpacingMm(Math.max(0, Math.min(20, parseFloat(e.target.value) || 0)))}
            className="w-full border border-black bg-background px-2 py-1.5"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          disabled={generating}
          onClick={() => void handleDownloadPdf()}
          className="border border-black bg-black text-white font-mono text-xs font-bold uppercase py-2.5 px-3 flex items-center justify-center gap-2 hover:bg-accent hover:text-black transition-colors disabled:opacity-50"
        >
          <FileText size={14} />
          {generating ? "Generating..." : "Download Print Sheet (PDF)"}
        </button>

        <button
          type="button"
          disabled={generating}
          onClick={() => void handleDownloadJpeg()}
          className="border border-black bg-background text-foreground font-mono text-xs font-bold uppercase py-2.5 px-3 flex items-center justify-center gap-2 hover:bg-accent hover:text-black transition-colors disabled:opacity-50"
        >
          <ImageIcon size={14} />
          {generating ? "Generating..." : "Download Print Sheet (JPG)"}
        </button>
      </div>
    </div>
  );
}
