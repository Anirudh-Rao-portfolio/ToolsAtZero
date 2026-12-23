import React, { useState, useEffect } from "react";
import { FileImage, Loader2, CheckCircle, Download, X, Copy } from "lucide-react";
import { FileItem } from "../types";

interface QueueItemProps {
  item: FileItem;
  expanded: boolean;
  onToggleDiagnostics: () => void;
  onRemove: () => void;
  onSelectChange: (selected: boolean) => void;
  onPreview: () => void;
  onDownload: () => void;
  onCopyDiagnostics: () => void;
  formatSize: (bytes: number) => string;
  isProcessing: boolean;
}

function LazyThumbnail({ blob, onClick }: { blob: Blob; onClick?: () => void }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [blob]);

  if (!url) {
    return <div className="w-8 h-8 bg-secondary animate-pulse border border-black shrink-0" />;
  }

  return (
    <img
      src={url}
      alt="Converted Thumbnail"
      onClick={onClick}
      className="w-8 h-8 object-cover border border-black hover:scale-105 transition-transform duration-105 cursor-pointer shrink-0"
    />
  );
}

export default function QueueItem({
  item,
  expanded,
  onToggleDiagnostics,
  onRemove,
  onSelectChange,
  onPreview,
  onDownload,
  onCopyDiagnostics,
  formatSize,
  isProcessing
}: QueueItemProps) {
  return (
    <div 
      className="border-b border-black last:border-b-0"
      tabIndex={0}
      aria-label={`File ${item.name}, size ${formatSize(item.size)}, status ${item.statusText || item.status}`}
    >
      <div className="p-3 flex items-center justify-between gap-4 font-mono text-xs hover:bg-secondary/15 transition-colors">
        <div className="flex items-center gap-3 min-w-0">
          <input
            type="checkbox"
            checked={!!item.selected}
            onChange={(e) => onSelectChange(e.target.checked)}
            className="w-3.5 h-3.5 border-black accent-black rounded cursor-pointer shrink-0 focus:outline-none focus:ring-1 focus:ring-black"
            aria-label={`Select ${item.name}`}
          />
          
          {item.status === "done" && item.blob ? (
            <LazyThumbnail blob={item.blob} onClick={onPreview} />
          ) : (
            <FileImage className="w-4 h-4 text-muted-foreground shrink-0" />
          )}
          
          <div className="min-w-0">
            <p className="font-semibold truncate uppercase max-w-[150px] sm:max-w-xs">{item.name}</p>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase">
              <span>{formatSize(item.size)}</span>
              {item.status === "done" && item.blob && (
                <>
                  <span>→</span>
                  <span className="text-green-700 font-bold">{formatSize(item.blob.size)}</span>
                  <span className="bg-green-100 text-green-800 px-1 font-bold">
                    -{((1 - (item.blob.size / item.size)) * 100).toFixed(0)}%
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0" aria-live="polite">
          {item.status === "queued" && (
            <span className="px-2 py-0.5 border border-black/35 text-[9px] uppercase font-bold bg-secondary/50 text-muted-foreground">
              Queued
            </span>
          )}
          {item.status === "reading" && (
            <span className="px-2 py-0.5 border border-blue-500 text-[9px] uppercase font-bold bg-blue-50/55 text-blue-800 animate-pulse flex items-center gap-1">
              <Loader2 className="w-2.5 h-2.5 animate-spin" /> Reading File...
            </span>
          )}
          {item.status === "extracting" && (
            <span className="px-2 py-0.5 border border-yellow-500 text-[9px] uppercase font-bold bg-yellow-50/55 text-yellow-800 animate-pulse flex items-center gap-1">
              <Loader2 className="w-2.5 h-2.5 animate-spin" /> {item.statusText || "Decoding RAW..."}
            </span>
          )}
          {item.status === "encoding" && (
            <span className="px-2 py-0.5 border border-black text-[9px] uppercase font-bold bg-accent/30 text-black animate-pulse flex items-center gap-1">
              <Loader2 className="w-2.5 h-2.5 animate-spin" /> {item.statusText || "Encoding Output..."}
            </span>
          )}
          {item.status === "done" && (
            <div className="flex items-center gap-2">
              <button
                onClick={onPreview}
                className="text-[9px] border border-black/45 px-1.5 py-0.5 hover:bg-secondary/40 font-bold uppercase"
              >
                Preview
              </button>
              <button
                onClick={onDownload}
                className="text-[9px] border border-black px-1.5 py-0.5 bg-accent hover:bg-black hover:text-white font-bold uppercase flex items-center gap-1"
              >
                <Download className="w-2.5 h-2.5" /> Download
              </button>
            </div>
          )}
          {item.status === "error" && (
            <div className="flex items-center gap-2">
              <button
                onClick={onCopyDiagnostics}
                className="text-[9px] border border-black/45 px-1.5 py-0.5 hover:bg-secondary/40 font-bold uppercase flex items-center gap-1"
                title="Copy diagnostic report to clipboard"
              >
                <Copy className="w-2.5 h-2.5" /> Copy Log
              </button>
              <div className="flex flex-col items-end">
                <span className="px-2 py-0.5 border border-destructive text-[9px] uppercase font-bold bg-destructive/10 text-destructive">
                  Failed
                </span>
                <button
                  onClick={onToggleDiagnostics}
                  className="text-[9px] underline hover:text-black uppercase font-bold text-destructive"
                >
                  {expanded ? "Hide Details" : "View Details"}
                </button>
              </div>
            </div>
          )}

          {!isProcessing && (
            <button
              onClick={onRemove}
              className="text-muted-foreground hover:text-black p-1 focus:outline-none"
              aria-label="Remove file"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {item.status === "error" && expanded && (
        <div className="px-3 pb-3 border-t border-dashed border-destructive/20 bg-destructive/5 text-[10px] space-y-2 font-mono text-left select-text uppercase tracking-tight">
          <p className="font-bold text-destructive mt-2">Diagnostic Report:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 mt-1 text-destructive/80">
            <div>Make: {item.diagnostics?.make || "Unknown"}</div>
            <div>Model: {item.diagnostics?.model || "Unknown"}</div>
            <div>Orientation: {item.diagnostics?.orientation || 1}</div>
            <div>Candidates Found: {item.diagnostics?.candidatesFoundCount || 0}</div>
            <div>Error Type: {item.diagnostics?.errorCategory || "Worker Crash"}</div>
            <div>Retries: {item.retryCount || 0} / 1</div>
          </div>

          {item.diagnostics?.candidates && item.diagnostics.candidates.length > 0 && (
            <div className="mt-2 overflow-x-auto border border-destructive/30">
              <table className="w-full text-[9px] text-left border-collapse">
                <thead>
                  <tr className="bg-destructive/10 border-b border-destructive/30">
                    <th className="p-1 font-bold">#</th>
                    <th className="p-1 font-bold">Range</th>
                    <th className="p-1 font-bold">Size</th>
                    <th className="p-1 font-bold">Resolution</th>
                    <th className="p-1 font-bold">SOF</th>
                    <th className="p-1 font-bold">EXIF</th>
                    <th className="p-1 font-bold">Status</th>
                    <th className="p-1 font-bold">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-destructive/20">
                  {item.diagnostics.candidates.map((cand: any) => (
                    <tr key={cand.index} className="hover:bg-destructive/5">
                      <td className="p-1">{cand.index}</td>
                      <td className="p-1">{cand.startOffset}-{cand.endOffset}</td>
                      <td className="p-1">{formatSize(cand.size)}</td>
                      <td className="p-1">{cand.width > 0 ? `${cand.width}x${cand.height}` : "UNKNOWN"}</td>
                      <td className="p-1">{cand.sofMarker}</td>
                      <td className="p-1">{cand.hasExif}</td>
                      <td className="p-1 font-bold">
                        <span className={
                          cand.decodeStatus === "Success" ? "text-green-700" :
                          cand.decodeStatus === "Failed" ? "text-red-700" :
                          "text-muted-foreground"
                        }>
                          {cand.decodeStatus}
                        </span>
                      </td>
                      <td className="p-1">{cand.decodeTimeMs ? `${cand.decodeTimeMs.toFixed(0)}ms` : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {item.diagnostics?.candidates && item.diagnostics.candidates.some((cand: any) => cand.decodeError) && (
            <div className="mt-2 space-y-1">
              <p className="font-bold text-destructive">Decode Exceptions:</p>
              {item.diagnostics.candidates.map((cand: any) => cand.decodeError && (
                <div key={cand.index} className="text-destructive/80 pl-2">
                  Candidate #{cand.index}: {cand.decodeError}
                </div>
              ))}
            </div>
          )}

          <p className="text-destructive mt-2 font-bold">Error Exception: {item.errorMsg}</p>
          {item.diagnostics?.processingTimeMs && (
            <p className="text-muted-foreground mt-0.5 text-[9px]">Time Elapsed: {item.diagnostics.processingTimeMs.toFixed(0)}ms</p>
          )}
        </div>
      )}
    </div>
  );
}
