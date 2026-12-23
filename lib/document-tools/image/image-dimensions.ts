import type { DimensionUnit } from "../types";

export function toPixels(value: number, unit: DimensionUnit, dpi: number): number {
  const safeDpi = Math.max(72, dpi || 200);
  switch (unit) {
    case "px":
      return Math.max(1, Math.round(value));
    case "mm":
      return Math.max(1, Math.round((value * safeDpi) / 25.4));
    case "cm":
      return Math.max(1, Math.round((value * safeDpi) / 2.54));
    case "in":
      return Math.max(1, Math.round(value * safeDpi));
  }
}

export function fromPixels(px: number, unit: DimensionUnit, dpi: number): number {
  const safeDpi = Math.max(72, dpi || 200);
  switch (unit) {
    case "px":
      return Math.round(px);
    case "mm":
      return Number(((px * 25.4) / safeDpi).toFixed(1));
    case "cm":
      return Number(((px * 2.54) / safeDpi).toFixed(2));
    case "in":
      return Number((px / safeDpi).toFixed(2));
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
