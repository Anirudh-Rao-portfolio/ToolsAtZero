"use client";

import type { DimensionUnit } from "@/lib/document-tools/types";
import { toPixels } from "@/lib/document-tools/image/image-dimensions";
import { Lock, Unlock } from "lucide-react";

interface DimensionControlsProps {
  width: number;
  height: number;
  unit: DimensionUnit;
  dpi: number;
  lockAspect: boolean;
  onWidthChange: (w: number) => void;
  onHeightChange: (h: number) => void;
  onUnitChange: (u: DimensionUnit) => void;
  onDpiChange: (dpi: number) => void;
  onToggleLock: () => void;
}

export function DimensionControls({
  width,
  height,
  unit,
  dpi,
  lockAspect,
  onWidthChange,
  onHeightChange,
  onUnitChange,
  onDpiChange,
  onToggleLock,
}: DimensionControlsProps) {
  const pxW = toPixels(width, unit, dpi);
  const pxH = toPixels(height, unit, dpi);

  return (
    <div className="space-y-3 border border-black bg-background p-3">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs font-bold uppercase">Dimensions & DPI</span>
        <button
          type="button"
          onClick={onToggleLock}
          className={`border border-black px-2 py-0.5 font-mono text-[10px] font-bold uppercase inline-flex items-center gap-1 ${
            lockAspect ? "bg-accent text-black" : "bg-secondary text-foreground"
          }`}
        >
          {lockAspect ? <Lock size={10} /> : <Unlock size={10} />}
          {lockAspect ? "Ratio Locked" : "Unlocked"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div>
          <label className="block font-mono text-[10px] uppercase text-muted-foreground mb-1">
            Width
          </label>
          <input
            type="number"
            min={0.1}
            step={unit === "px" ? 1 : 0.1}
            value={width}
            onChange={(e) => onWidthChange(Math.max(0.1, parseFloat(e.target.value) || 1))}
            className="w-full border border-black bg-background px-2 py-1.5 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-muted-foreground mb-1">
            Height
          </label>
          <input
            type="number"
            min={0.1}
            step={unit === "px" ? 1 : 0.1}
            value={height}
            onChange={(e) => onHeightChange(Math.max(0.1, parseFloat(e.target.value) || 1))}
            className="w-full border border-black bg-background px-2 py-1.5 font-mono text-xs"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-muted-foreground mb-1">
            Unit
          </label>
          <select
            value={unit}
            onChange={(e) => onUnitChange(e.target.value as DimensionUnit)}
            className="w-full border border-black bg-background px-2 py-1.5 font-mono text-xs"
          >
            <option value="px">px</option>
            <option value="mm">mm</option>
            <option value="cm">cm</option>
            <option value="in">in</option>
          </select>
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-muted-foreground mb-1">
            DPI
          </label>
          <select
            value={dpi}
            onChange={(e) => onDpiChange(parseInt(e.target.value, 10))}
            className="w-full border border-black bg-background px-2 py-1.5 font-mono text-xs"
          >
            <option value={72}>72 DPI</option>
            <option value={96}>96 DPI</option>
            <option value={150}>150 DPI</option>
            <option value={200}>200 DPI</option>
            <option value={300}>300 DPI</option>
            <option value={600}>600 DPI</option>
          </select>
        </div>
      </div>

      <p className="font-mono text-[10px] text-muted-foreground">
        Output pixel size: <strong className="text-foreground">{pxW} × {pxH} px</strong>
      </p>
    </div>
  );
}
