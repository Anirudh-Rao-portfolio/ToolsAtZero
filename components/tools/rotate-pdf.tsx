"use client";

import { useState } from "react";
import {
  renderPdfThumbnails,
  rotatePdfBytes,
  validatePdfFile,
} from "@/lib/document-tools/pdf/pdf-engine";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { UploadZone } from "@/components/document-tools/UploadZone";
import {
  RotateCw,
  RotateCcw,
  RefreshCw,
  Download,
  CheckSquare,
  Square,
} from "lucide-react";

interface PageThumb {
  pageNumber: number;
  dataUrl: string;
}

export default function RotatePdfTool() {
  const [fileName, setFileName] = useState<string>("");
  const [pdfBuffer, setPdfBuffer] = useState<ArrayBuffer | null>(null);
  const [thumbnails, setThumbnails] = useState<PageThumb[]>([]);
  const [pageCount, setPageCount] = useState<number>(0);
  const [rotations, setRotations] = useState<Record<number, number>>({});
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState<boolean>(false);
  const [progressText, setProgressText] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setLoading(true);
    setProgressText("Validating PDF...");
    try {
      const buf = await validatePdfFile(files[0]);
      setFileName(files[0].name);
      setPdfBuffer(buf);
      setRotations({});
      setSelected(new Set());

      const rendered = await renderPdfThumbnails(buf, {
        scale: 0.4,
        onProgress: (done, total) => setProgressText(`Rendering preview ${done}/${total}...`),
      });
      setPageCount(rendered.pageCount);
      setThumbnails(rendered.thumbnails);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load PDF. It may be password-protected or corrupted."
      );
      setPdfBuffer(null);
      setThumbnails([]);
    } finally {
      setLoading(false);
      setProgressText("");
    }
  };

  const rotateIndices = (indices: number[], delta: number) => {
    setRotations((prev) => {
      const next = { ...prev };
      indices.forEach((idx) => {
        next[idx] = (((next[idx] || 0) + delta) % 360 + 360) % 360;
      });
      return next;
    });
  };

  const handleRotateSelected = (delta: number) => {
    if (selected.size === 0) return;
    rotateIndices(Array.from(selected), delta);
  };

  const handleRotateAll = (delta: number) => {
    const all = Array.from({ length: pageCount }, (_, i) => i);
    rotateIndices(all, delta);
  };

  const toggleSelect = (idx: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const handleDownload = async () => {
    if (!pdfBuffer) return;
    setLoading(true);
    setProgressText("Saving rotated PDF...");
    try {
      const outBytes = await rotatePdfBytes(pdfBuffer, rotations);
      const outName = fileName.replace(/\.pdf$/i, "") + "-rotated.pdf";
      triggerBlobDownload(
        new Blob([outBytes as unknown as BlobPart], { type: "application/pdf" }),
        outName
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save rotated PDF.");
    } finally {
      setLoading(false);
      setProgressText("");
    }
  };

  return (
    <div className="space-y-6">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept="application/pdf,.pdf"
        label="Upload PDF to rotate pages"
        hint="Supports multi-page PDFs up to 100 MB. Rotate individual, selected, or all pages."
        error={error}
        disabled={loading}
      />

      {loading && progressText && (
        <div className="border border-black bg-accent/20 px-4 py-2 font-mono text-xs font-bold">
          {progressText}
        </div>
      )}

      {thumbnails.length > 0 && (
        <div className="space-y-4">
          <div className="border border-black bg-secondary/40 p-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleRotateAll(-90)}
                className="border border-black bg-background px-2.5 py-1.5 font-bold uppercase inline-flex items-center gap-1 hover:bg-accent"
              >
                <RotateCcw size={13} /> All -90°
              </button>
              <button
                type="button"
                onClick={() => handleRotateAll(90)}
                className="border border-black bg-background px-2.5 py-1.5 font-bold uppercase inline-flex items-center gap-1 hover:bg-accent"
              >
                <RotateCw size={13} /> All +90°
              </button>
              <button
                type="button"
                disabled={selected.size === 0}
                onClick={() => handleRotateSelected(-90)}
                className="border border-black bg-background px-2.5 py-1.5 font-bold uppercase inline-flex items-center gap-1 hover:bg-accent disabled:opacity-40"
              >
                <RotateCcw size={13} /> Selected ({selected.size}) -90°
              </button>
              <button
                type="button"
                disabled={selected.size === 0}
                onClick={() => handleRotateSelected(90)}
                className="border border-black bg-background px-2.5 py-1.5 font-bold uppercase inline-flex items-center gap-1 hover:bg-accent disabled:opacity-40"
              >
                <RotateCw size={13} /> Selected ({selected.size}) +90°
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setSelected(
                    selected.size === pageCount
                      ? new Set()
                      : new Set(Array.from({ length: pageCount }, (_, i) => i))
                  )
                }
                className="border border-black bg-background px-2 py-1 uppercase"
              >
                {selected.size === pageCount ? "Clear Selection" : "Select All"}
              </button>
              <button
                type="button"
                onClick={() => setRotations({})}
                className="border border-black bg-background px-2 py-1 uppercase inline-flex items-center gap-1"
              >
                <RefreshCw size={11} /> Reset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {thumbnails.map((t) => {
              const idx = t.pageNumber - 1;
              const angle = rotations[idx] || 0;
              const isSel = selected.has(idx);

              return (
                <div
                  key={t.pageNumber}
                  className={`border border-black p-2.5 space-y-2 bg-background ${
                    isSel ? "ring-2 ring-black bg-accent/10" : ""
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => toggleSelect(idx)}
                      className="inline-flex items-center gap-1 uppercase"
                    >
                      {isSel ? <CheckSquare size={13} /> : <Square size={13} />}
                      Page {t.pageNumber}
                    </button>
                    {angle !== 0 && (
                      <span className="bg-accent px-1 border border-black">{angle}°</span>
                    )}
                  </div>

                  <div className="h-44 flex items-center justify-center bg-secondary/40 border border-black/20 overflow-hidden p-1">
                    <img
                      src={t.dataUrl}
                      alt={`Page ${t.pageNumber}`}
                      style={{ transform: `rotate(${angle}deg)` }}
                      className="max-h-36 max-w-full object-contain transition-transform duration-150"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
                    <button
                      type="button"
                      onClick={() => rotateIndices([idx], -90)}
                      aria-label={`Rotate page ${t.pageNumber} anticlockwise`}
                      className="border border-black py-1 flex items-center justify-center gap-1 hover:bg-accent"
                    >
                      <RotateCcw size={11} /> -90°
                    </button>
                    <button
                      type="button"
                      onClick={() => rotateIndices([idx], 90)}
                      aria-label={`Rotate page ${t.pageNumber} clockwise`}
                      className="border border-black py-1 flex items-center justify-center gap-1 hover:bg-accent"
                    >
                      <RotateCw size={11} /> +90°
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => void handleDownload()}
            className="w-full border border-black bg-accent text-black font-mono text-xs font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-colors"
          >
            <Download size={15} />
            Download Rotated PDF ({pageCount} pages)
          </button>
        </div>
      )}
    </div>
  );
}
