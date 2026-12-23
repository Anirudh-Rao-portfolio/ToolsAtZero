"use client";

import type { OutputFormat } from "@/lib/document-tools/types";

interface CompressionControlsProps {
  format: OutputFormat;
  allowedFormats: OutputFormat[];
  targetMaxKB: number | "";
  quality: number;
  onFormatChange: (fmt: OutputFormat) => void;
  onTargetMaxKBChange: (kb: number | "") => void;
  onQualityChange: (q: number) => void;
}

export function CompressionControls({
  format,
  allowedFormats,
  targetMaxKB,
  quality,
  onFormatChange,
  onTargetMaxKBChange,
  onQualityChange,
}: CompressionControlsProps) {
  return (
    <div className="space-y-3 border border-black bg-background p-3">
      <span className="block font-mono text-xs font-bold uppercase">
        Format & File Size Target
      </span>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block font-mono text-[10px] uppercase text-muted-foreground mb-1">
            Output Format
          </label>
          <select
            value={format}
            onChange={(e) => onFormatChange(e.target.value as OutputFormat)}
            className="w-full border border-black bg-background px-2 py-1.5 font-mono text-xs"
          >
            {allowedFormats.map((f) => (
              <option key={f} value={f}>
                {f.replace("image/", "").toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-[10px] uppercase text-muted-foreground mb-1">
            Target Max Size (KB, optional)
          </label>
          <input
            type="number"
            min={5}
            max={5000}
            placeholder="No limit"
            value={targetMaxKB}
            onChange={(e) => {
              const v = e.target.value;
              onTargetMaxKBChange(v === "" ? "" : Math.max(5, parseInt(v, 10) || 50));
            }}
            className="w-full border border-black bg-background px-2 py-1.5 font-mono text-xs"
          />
        </div>
      </div>

      {format !== "image/png" && (
        <div className="space-y-1">
          <div className="flex justify-between font-mono text-[10px]">
            <span className="uppercase text-muted-foreground">
              {targetMaxKB ? "Max Initial Quality" : "Quality"}
            </span>
            <span className="font-bold">{Math.round(quality * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.02}
            value={quality}
            onChange={(e) => onQualityChange(parseFloat(e.target.value))}
            className="w-full accent-black"
          />
        </div>
      )}
    </div>
  );
}
