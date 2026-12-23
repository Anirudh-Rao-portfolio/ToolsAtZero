"use client";

interface BackgroundSelectorProps {
  value: string; // hex or "transparent"
  allowTransparent?: boolean;
  presets?: { label: string; value: string }[];
  onChange: (val: string) => void;
}

const DEFAULT_PRESETS = [
  { label: "White", value: "#FFFFFF" },
  { label: "Light Blue", value: "#E6F2FF" },
  { label: "Light Grey", value: "#F3F4F6" },
];

export function BackgroundSelector({
  value,
  allowTransparent = false,
  presets = DEFAULT_PRESETS,
  onChange,
}: BackgroundSelectorProps) {
  return (
    <div className="space-y-2 border border-black bg-background p-3">
      <span className="block font-mono text-xs font-bold uppercase">
        Background Fill
      </span>

      <div className="flex flex-wrap items-center gap-2">
        {presets.map((p) => (
          <button
            key={p.value}
            type="button"
            onClick={() => onChange(p.value)}
            className={`border border-black px-2.5 py-1 font-mono text-[11px] flex items-center gap-1.5 ${
              value.toLowerCase() === p.value.toLowerCase()
                ? "bg-black text-white"
                : "bg-background text-foreground hover:bg-secondary"
            }`}
          >
            <span
              className="w-3 h-3 border border-black/40 inline-block"
              style={{ backgroundColor: p.value }}
            />
            {p.label}
          </button>
        ))}

        {allowTransparent && (
          <button
            type="button"
            onClick={() => onChange("transparent")}
            className={`border border-black px-2.5 py-1 font-mono text-[11px] ${
              value === "transparent"
                ? "bg-black text-white"
                : "bg-background text-foreground hover:bg-secondary"
            }`}
          >
            Transparent
          </button>
        )}

        <label className="inline-flex items-center gap-1.5 border border-black px-2 py-1 font-mono text-[11px] cursor-pointer bg-secondary/50">
          <span>Custom</span>
          <input
            type="color"
            value={value === "transparent" ? "#FFFFFF" : value}
            onChange={(e) => onChange(e.target.value)}
            className="w-5 h-5 border-0 p-0 bg-transparent cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
}
