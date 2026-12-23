"use client";

import type { DocumentPreset } from "@/lib/document-tools/types";
import { ExternalLink, CheckCircle2, Info } from "lucide-react";

interface PresetSelectorProps {
  presets: DocumentPreset[];
  selectedId: string;
  onSelect: (preset: DocumentPreset) => void;
}

export function PresetSelector({
  presets,
  selectedId,
  onSelect,
}: PresetSelectorProps) {
  const active = presets.find((p) => p.id === selectedId);

  return (
    <div className="space-y-3">
      <label className="block font-mono text-xs font-bold uppercase text-foreground">
        Select Preset
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {presets.map((preset) => {
          const isSelected = preset.id === selectedId;
          const badgeClass =
            preset.status === "official"
              ? "bg-accent text-black border-black"
              : preset.status === "common"
                ? "bg-secondary text-foreground border-black"
                : "bg-background text-muted-foreground border-black/50";

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelect(preset)}
              className={`text-left border border-black p-3 transition-colors ${
                isSelected
                  ? "bg-black text-white"
                  : "bg-background text-foreground hover:bg-secondary/70"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-xs font-bold leading-snug">
                  {preset.name}
                </span>
                <span
                  className={`font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 border shrink-0 ${
                    isSelected ? "bg-accent text-black border-accent" : badgeClass
                  }`}
                >
                  {preset.status}
                </span>
              </div>
              <p
                className={`font-mono text-[10px] mt-1.5 ${
                  isSelected ? "text-neutral-300" : "text-muted-foreground"
                }`}
              >
                {preset.width} × {preset.height} {preset.unit} · {preset.dpi} DPI
                {preset.maxFileSizeKB ? ` · Max ${preset.maxFileSizeKB} KB` : ""}
              </p>
            </button>
          );
        })}
      </div>

      {active && (
        <div className="border border-black bg-secondary/50 p-3 font-mono text-[11px] space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-foreground">
            {active.status === "official" ? (
              <CheckCircle2 size={13} className="text-green-700 shrink-0" />
            ) : (
              <Info size={13} className="text-foreground shrink-0" />
            )}
            <span>
              {active.status === "official"
                ? "Verified Portal Specification"
                : active.status === "common"
                  ? "Commonly Requested Specification"
                  : "Custom User Settings"}
            </span>
          </div>
          {active.notes && <p className="text-muted-foreground">{active.notes}</p>}
          {active.sourceUrl && (
            <p className="text-[10px] text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>Source: {active.sourceLabel || active.sourceUrl}</span>
              <a
                href={active.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 underline text-foreground hover:text-black"
              >
                Portal <ExternalLink size={10} />
              </a>
              {active.verificationDate && (
                <span>· Verified: {active.verificationDate}</span>
              )}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
