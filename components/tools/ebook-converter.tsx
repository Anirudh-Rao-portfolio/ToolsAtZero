"use client";

import { useEffect, useRef, useState } from "react";
import type {
  ConversionOutput,
  InputEbookFormat,
  OutputEbookFormat,
} from "@/lib/ebook-converter/types";
import { detectEbookFormat } from "@/lib/ebook-converter/FormatDetector";
import {
  ALL_OUTPUT_FORMATS,
  getCompatibility,
} from "@/lib/ebook-converter/ConversionCompatibility";
import { convertEbookFile } from "@/lib/ebook-converter/EbookConverter";
import { createZipFromFiles } from "@/lib/document-tools/image/image-transform";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { formatBytes } from "@/lib/document-tools/image/image-dimensions";
import { UploadZone } from "@/components/document-tools/UploadZone";
import {
  BookOpen,
  Download,
  RefreshCw,
  Trash2,
  AlertTriangle,
  Archive,
  CheckCircle2,
} from "lucide-react";

interface QueuedEbook {
  id: string;
  file: File;
  inputFormat: InputEbookFormat;
  formatLabel: string;
  output?: ConversionOutput;
  outputUrl?: string;
  error?: string;
}

export default function EbookConverterTool() {
  const [queue, setQueue] = useState<QueuedEbook[]>([]);
  const [targetFormat, setTargetFormat] = useState<OutputEbookFormat>("epub");
  const [pdfPageSize, setPdfPageSize] = useState<"letter" | "a4">("letter");
  const [pdfFontSize, setPdfFontSize] = useState<number>(11);

  const [converting, setConverting] = useState<boolean>(false);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [progressMsg, setProgressMsg] = useState<string>("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const queueRef = useRef<QueuedEbook[]>([]);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    return () => {
      queueRef.current.forEach((item) => {
        if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
      });
    };
  }, []);

  const handleFilesSelected = async (files: File[]) => {
    setUploadError(null);
    const added: QueuedEbook[] = [];

    for (const file of files.slice(0, 10)) {
      try {
        const detected = await detectEbookFormat(file);
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          inputFormat: detected.format,
          formatLabel: detected.label,
        });
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : `Unsupported file: ${file.name}`);
      }
    }

    if (added.length > 0) {
      setQueue((prev) => [...prev, ...added]);
      // Auto-pick first compatible output for the first uploaded file
      const firstInput = added[0].inputFormat;
      const firstValid = ALL_OUTPUT_FORMATS.find(
        (o) => getCompatibility(firstInput, o.id).supported
      );
      if (firstValid) setTargetFormat(firstValid.id);
    }
  };

  const primaryFormat: InputEbookFormat | null = queue[0]?.inputFormat || null;

  const handleConvertAll = async () => {
    if (queue.length === 0) return;
    setConverting(true);
    setProgressPct(0);

    const updated = [...queue];
    for (let i = 0; i < updated.length; i++) {
      const item = updated[i];
      if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
      try {
        const out = await convertEbookFile(item.file, item.inputFormat, targetFormat, {
          pageSize: pdfPageSize,
          fontSizePt: pdfFontSize,
          onProgress: (pct, msg) => {
            const overall = Math.round(((i + pct / 100) / updated.length) * 100);
            setProgressPct(overall);
            setProgressMsg(`[${i + 1}/${updated.length}] ${msg}`);
          },
        });
        updated[i] = {
          ...item,
          output: out,
          outputUrl: URL.createObjectURL(out.blob),
          error: undefined,
        };
      } catch (err) {
        updated[i] = {
          ...item,
          output: undefined,
          outputUrl: undefined,
          error: err instanceof Error ? err.message : "Conversion failed.",
        };
      }
    }

    setQueue(updated);
    setConverting(false);
    setProgressMsg("");
  };

  const handleReset = () => {
    queue.forEach((item) => {
      if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
    });
    setQueue([]);
    setUploadError(null);
    setProgressPct(0);
    setProgressMsg("");
  };

  const completedItems = queue.filter((q) => q.output);

  const handleDownloadZip = async () => {
    if (completedItems.length < 2) return;
    const zipBlob = await createZipFromFiles(
      completedItems.map((q) => ({ name: q.output!.filename, blob: q.output!.blob }))
    );
    triggerBlobDownload(zipBlob, `converted-ebooks-${completedItems.length}.zip`);
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept=".epub,.mobi,.azw,.azw3,.fb2,.cbz,.pdf"
        multiple
        label="Drop eBook file(s) here or click to browse"
        hint="Supports DRM-free EPUB, MOBI, AZW, AZW3, FB2, CBZ, and PDF (up to 10 files)."
        error={uploadError}
        disabled={converting}
      />

      {queue.length > 0 && (
        <div className="space-y-5">
          {/* File Queue */}
          <div className="border border-black bg-background p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-black/15 pb-2">
              <span className="font-bold uppercase flex items-center gap-1.5">
                <BookOpen size={14} /> Loaded Files ({queue.length})
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="uppercase underline text-destructive text-[11px]"
              >
                Reset All
              </button>
            </div>

            <div className="space-y-2">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className="border border-black bg-secondary/40 p-2.5 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-bold truncate">{item.file.name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      Detected: <strong className="text-foreground">{item.formatLabel}</strong> ·{" "}
                      {formatBytes(item.file.size)}
                    </p>
                    {item.error && (
                      <p className="text-destructive text-[11px] mt-1 flex items-center gap-1">
                        <AlertTriangle size={12} /> {item.error}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {item.output && (
                      <button
                        type="button"
                        onClick={() =>
                          triggerBlobDownload(item.output!.blob, item.output!.filename)
                        }
                        className="border border-black bg-accent text-black font-bold uppercase px-3 py-1.5 inline-flex items-center gap-1 hover:bg-black hover:text-white"
                      >
                        <Download size={12} /> {item.output.outputFormat.toUpperCase()} (
                        {formatBytes(item.output.sizeBytes)})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (item.outputUrl) URL.revokeObjectURL(item.outputUrl);
                        setQueue((prev) => prev.filter((q) => q.id !== item.id));
                      }}
                      aria-label={`Remove ${item.file.name}`}
                      className="border border-black bg-background p-1.5 text-destructive hover:bg-destructive hover:text-white"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Output Format Selector */}
          <div className="border border-black bg-background p-4 space-y-3">
            <span className="block font-bold uppercase">Select Output Format</span>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {ALL_OUTPUT_FORMATS.map((fmt) => {
                const compat = primaryFormat
                  ? getCompatibility(primaryFormat, fmt.id)
                  : { supported: true };
                const isSelected = targetFormat === fmt.id;

                return (
                  <button
                    key={fmt.id}
                    type="button"
                    disabled={!compat.supported || converting}
                    onClick={() => setTargetFormat(fmt.id)}
                    title={compat.reason || compat.notes}
                    className={`border border-black p-2.5 text-left transition-colors ${
                      !compat.supported
                        ? "opacity-40 bg-secondary cursor-not-allowed"
                        : isSelected
                          ? "bg-black text-white"
                          : "bg-background hover:bg-accent"
                    }`}
                  >
                    <span className="block font-bold text-xs uppercase">{fmt.label}</span>
                    <span
                      className={`block text-[9px] mt-0.5 ${
                        isSelected ? "text-accent" : "text-muted-foreground"
                      }`}
                    >
                      {compat.supported ? fmt.ext : "Unavailable"}
                    </span>
                  </button>
                );
              })}
            </div>

            {primaryFormat && (
              <div className="border border-black/30 bg-secondary/40 p-2.5 text-[11px] text-muted-foreground">
                {(() => {
                  const activeCompat = getCompatibility(primaryFormat, targetFormat);
                  return activeCompat.supported
                    ? activeCompat.notes
                    : activeCompat.reason;
                })()}
              </div>
            )}

            {targetFormat === "pdf" && (
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-black/15">
                <div>
                  <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                    PDF Paper Size
                  </label>
                  <select
                    value={pdfPageSize}
                    onChange={(e) => setPdfPageSize(e.target.value as "letter" | "a4")}
                    className="w-full border border-black bg-background px-2 py-1.5"
                  >
                    <option value="letter">US Letter (8.5 × 11 in)</option>
                    <option value="a4">A4 (210 × 297 mm)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-muted-foreground mb-1">
                    Text Font Size (pt)
                  </label>
                  <input
                    type="number"
                    min={9}
                    max={16}
                    value={pdfFontSize}
                    onChange={(e) =>
                      setPdfFontSize(Math.max(9, Math.min(16, parseInt(e.target.value, 10) || 11)))
                    }
                    className="w-full border border-black bg-background px-2 py-1.5"
                  />
                </div>
              </div>
            )}
          </div>

          {converting && (
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <span>{progressMsg}</span>
                <span className="font-bold">{progressPct}%</span>
              </div>
              <div className="w-full h-3 border border-black bg-secondary">
                <div
                  className="h-full bg-accent transition-all duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={converting || (primaryFormat ? !getCompatibility(primaryFormat, targetFormat).supported : false)}
              onClick={() => void handleConvertAll()}
              className="flex-1 border border-black bg-accent text-black font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-colors disabled:opacity-50"
            >
              <RefreshCw size={15} className={converting ? "animate-spin" : ""} />
              {converting
                ? "Converting..."
                : `Convert ${queue.length > 1 ? `${queue.length} Files ` : ""}to ${targetFormat.toUpperCase()}`}
            </button>

            {completedItems.length > 1 && (
              <button
                type="button"
                onClick={() => void handleDownloadZip()}
                className="border border-black bg-black text-white font-bold uppercase py-3 px-4 inline-flex items-center gap-2 hover:bg-accent hover:text-black"
              >
                <Archive size={15} /> Download All (ZIP)
              </button>
            )}
          </div>

          {completedItems.length > 0 && (
            <div className="border border-black bg-secondary/30 p-3 space-y-1.5">
              <p className="font-bold flex items-center gap-1.5 text-green-700">
                <CheckCircle2 size={14} /> Ready for download ({completedItems.length} file
                {completedItems.length > 1 ? "s" : ""})
              </p>
              {completedItems.flatMap((c) => c.output?.warnings || []).map((w, idx) => (
                <p key={idx} className="text-[11px] text-muted-foreground">
                  Note: {w}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
