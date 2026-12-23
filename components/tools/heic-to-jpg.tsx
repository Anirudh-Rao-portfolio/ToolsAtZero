"use client";

import { useEffect, useRef, useState } from "react";
import { decodeHeicToJpegBlob } from "@/lib/document-tools/image/heic-decoder";
import { createZipFromFiles } from "@/lib/document-tools/image/image-transform";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { formatBytes } from "@/lib/document-tools/image/image-dimensions";
import { UploadZone } from "@/components/document-tools/UploadZone";
import { Download, Archive, Trash2 } from "lucide-react";

interface ConvertedHeic {
  id: string;
  originalName: string;
  outputName: string;
  originalSize: number;
  blob: Blob;
  url: string;
}

export default function HeicToJpgTool() {
  const [quality, setQuality] = useState<number>(0.92);
  const [results, setResults] = useState<ConvertedHeic[]>([]);
  const [processing, setProcessing] = useState<boolean>(false);
  const [progressMsg, setProgressMsg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const resultsRef = useRef<ConvertedHeic[]>([]);

  useEffect(() => {
    resultsRef.current = results;
  }, [results]);

  useEffect(() => {
    return () => {
      resultsRef.current.forEach((r) => URL.revokeObjectURL(r.url));
    };
  }, []);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setProcessing(true);
    const added: ConvertedHeic[] = [];

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      setProgressMsg(`Decoding ${i + 1} of ${files.length}: ${f.name}...`);
      try {
        const jpgBlob = await decodeHeicToJpegBlob(f, quality);
        const url = URL.createObjectURL(jpgBlob);
        added.push({
          id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          originalName: f.name,
          outputName: f.name.replace(/\.(heic|heif)$/i, "") + ".jpg",
          originalSize: f.size,
          blob: jpgBlob,
          url,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : `Failed to decode ${f.name}`);
      }
    }

    if (added.length > 0) {
      setResults((prev) => [...prev, ...added]);
    }
    setProcessing(false);
    setProgressMsg("");
  };

  const handleDownloadZip = async () => {
    if (results.length === 0) return;
    const zipBlob = await createZipFromFiles(
      results.map((r) => ({ name: r.outputName, blob: r.blob }))
    );
    triggerBlobDownload(zipBlob, `heic-converted-${results.length}.zip`);
  };

  return (
    <div className="space-y-6">
      <div className="border border-black bg-background p-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
        <span className="font-bold uppercase">JPEG Output Quality</span>
        <div className="flex items-center gap-2 w-full sm:w-64">
          <input
            type="range"
            min={0.5}
            max={1}
            step={0.02}
            value={quality}
            onChange={(e) => setQuality(parseFloat(e.target.value))}
            className="w-full accent-black"
          />
          <span className="font-bold w-10 text-right">{Math.round(quality * 100)}%</span>
        </div>
      </div>

      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept=".heic,.heif,image/heic,image/heif"
        multiple
        label="Upload iPhone HEIC or HEIF photos"
        hint="Supports single or batch .heic / .heif files. Converts locally to standard JPG."
        error={error}
        disabled={processing}
      />

      {processing && progressMsg && (
        <div className="border border-black bg-accent/20 px-4 py-2 font-mono text-xs font-bold">
          {progressMsg}
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold uppercase">
              Converted Images ({results.length})
            </span>
            <div className="flex items-center gap-2">
              {results.length > 1 && (
                <button
                  type="button"
                  onClick={() => void handleDownloadZip()}
                  className="border border-black bg-accent px-3 py-1.5 font-mono text-xs font-bold uppercase inline-flex items-center gap-1.5 hover:bg-black hover:text-white transition-colors"
                >
                  <Archive size={14} /> Download All (ZIP)
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  results.forEach((r) => URL.revokeObjectURL(r.url));
                  setResults([]);
                }}
                className="border border-black bg-background px-2.5 py-1.5 font-mono text-xs uppercase text-destructive"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {results.map((r) => (
              <div key={r.id} className="border border-black bg-background p-3 space-y-2">
                <img
                  src={r.url}
                  alt={r.outputName}
                  className="w-full h-44 object-contain bg-secondary/40 border border-black/20"
                />
                <div className="font-mono text-[11px]">
                  <p className="font-bold truncate">{r.outputName}</p>
                  <p className="text-muted-foreground">
                    {formatBytes(r.originalSize)} → {formatBytes(r.blob.size)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => triggerBlobDownload(r.blob, r.outputName)}
                    className="flex-1 border border-black bg-black text-white font-mono text-[11px] font-bold uppercase py-1.5 inline-flex items-center justify-center gap-1 hover:bg-accent hover:text-black"
                  >
                    <Download size={12} /> Download JPG
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(r.url);
                      setResults((prev) => prev.filter((item) => item.id !== r.id));
                    }}
                    aria-label={`Remove ${r.outputName}`}
                    className="border border-black p-1.5 text-destructive hover:bg-destructive hover:text-white"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
