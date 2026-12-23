import React from "react";
import { ConverterConfig } from "../types";

interface SettingsPanelProps {
  config: ConverterConfig;
  outputFormat: string;
  setOutputFormat: (format: string) => void;
  quality: number;
  setQuality: (quality: number) => void;
  stripMetadata: boolean;
  setStripMetadata: (val: boolean) => void;
}

export default function SettingsPanel({
  config,
  outputFormat,
  setOutputFormat,
  quality,
  setQuality,
  stripMetadata,
  setStripMetadata
}: SettingsPanelProps) {
  const supportsQuality = config.capabilities?.quality;
  const supportsMetadata = config.capabilities?.metadata;

  return (
    <div className="border border-black p-4 bg-secondary/15 space-y-4 font-mono text-xs uppercase tracking-wide">
      <h3 className="font-editorial text-sm font-black border-b border-black/10 pb-2">Conversion Options</h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {/* Output format selector */}
        <div className="space-y-1">
          <label className="font-bold text-[10px] text-muted-foreground block">Output Format</label>
          <select
            value={outputFormat}
            onChange={(e) => setOutputFormat(e.target.value)}
            className="w-full p-2 border border-black bg-background focus:outline-none focus:ring-1 focus:ring-black uppercase text-xs"
          >
            {config.supportedOutputs.map((fmt) => (
              <option key={fmt} value={fmt}>
                {fmt}
              </option>
            ))}
          </select>
        </div>

        {/* Quality slider */}
        {supportsQuality && (outputFormat === "webp" || outputFormat === "jpg" || outputFormat === "jpeg") && (
          <div className="space-y-1">
            <div className="flex justify-between items-center text-[10px] text-muted-foreground font-bold">
              <label>Encoding Quality</label>
              <span>{Math.round(quality * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={quality}
              onChange={(e) => setQuality(parseFloat(e.target.value))}
              className="w-full accent-black cursor-pointer"
            />
          </div>
        )}

        {/* Metadata Toggle */}
        {supportsMetadata && (
          <div className="flex items-center gap-2 pt-4">
            <input
              type="checkbox"
              id="strip-metadata"
              checked={stripMetadata}
              onChange={(e) => setStripMetadata(e.target.checked)}
              className="w-4 h-4 border-black accent-black rounded cursor-pointer"
            />
            <label htmlFor="strip-metadata" className="font-bold text-[10px] text-muted-foreground cursor-pointer select-none">
              Strip Metadata / EXIF Profile
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
