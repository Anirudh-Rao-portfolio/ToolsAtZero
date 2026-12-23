"use client";

import { useEffect, useState, useCallback } from "react";
import type {
  CompressionResult,
  CropRect,
  DimensionUnit,
  DocumentPreset,
  LoadedImage,
  OutputFormat,
} from "@/lib/document-tools/types";
import { PASSPORT_PHOTO_PRESETS } from "@/lib/document-tools/presets/passport-photo";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import { fromPixels, toPixels } from "@/lib/document-tools/image/image-dimensions";
import { computeAspectCrop } from "@/lib/document-tools/image/image-crop";
import { renderToCanvas } from "@/lib/document-tools/image/image-resize";
import { compressCanvasToTarget } from "@/lib/document-tools/image/image-compress";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { UploadZone } from "@/components/document-tools/UploadZone";
import { PresetSelector } from "@/components/document-tools/PresetSelector";
import { CropEditor } from "@/components/document-tools/CropEditor";
import { DimensionControls } from "@/components/document-tools/DimensionControls";
import { CompressionControls } from "@/components/document-tools/CompressionControls";
import { BackgroundSelector } from "@/components/document-tools/BackgroundSelector";
import { DownloadPanel } from "@/components/document-tools/DownloadPanel";
import { PrintSheetGenerator } from "@/components/document-tools/PrintSheetGenerator";
import { ChevronDown, ChevronUp, Sliders } from "lucide-react";

export default function PassportSizePhotoTool() {
  const defaultPreset = PASSPORT_PHOTO_PRESETS[0];

  const [image, setImage] = useState<LoadedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(defaultPreset.id);

  const [width, setWidth] = useState<number>(defaultPreset.width);
  const [height, setHeight] = useState<number>(defaultPreset.height);
  const [unit, setUnit] = useState<DimensionUnit>(defaultPreset.unit);
  const [dpi, setDpi] = useState<number>(defaultPreset.dpi);
  const [lockAspect, setLockAspect] = useState<boolean>(true);

  const [format, setFormat] = useState<OutputFormat>(defaultPreset.defaultFormat);
  const [targetMaxKB, setTargetMaxKB] = useState<number | "">(defaultPreset.maxFileSizeKB ?? 300);
  const [quality, setQuality] = useState<number>(0.94);
  const [backgroundColor, setBackgroundColor] = useState<string>(defaultPreset.defaultBackgroundColor);
  const [showFaceGuide, setShowFaceGuide] = useState<boolean>(true);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, width: 100, height: 100 });
  const [result, setResult] = useState<CompressionResult | null>(null);

  const targetPxW = toPixels(width, unit, dpi);
  const targetPxH = toPixels(height, unit, dpi);
  const targetAspect = targetPxW / Math.max(1, targetPxH);
  const photoWidthMm = fromPixels(targetPxW, "mm", dpi);
  const photoHeightMm = fromPixels(targetPxH, "mm", dpi);

  useEffect(() => {
    return () => releaseLoadedImage(image);
  }, [image]);

  useEffect(() => {
    return () => {
      if (result?.url) URL.revokeObjectURL(result.url);
    };
  }, [result]);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    try {
      const loaded = await loadImageFile(files[0], ["image/jpeg", "image/png", "image/webp"]);
      releaseLoadedImage(image);
      setImage(loaded);
      setCrop(computeAspectCrop(loaded.width, loaded.height, targetAspect));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load photograph.");
    }
  };

  const handlePresetSelect = (preset: DocumentPreset) => {
    setSelectedPresetId(preset.id);
    setWidth(preset.width);
    setHeight(preset.height);
    setUnit(preset.unit);
    setDpi(preset.dpi);
    setFormat(preset.defaultFormat);
    setTargetMaxKB(preset.maxFileSizeKB ?? "");
    setBackgroundColor(preset.defaultBackgroundColor);

    if (image) {
      const nextPxW = toPixels(preset.width, preset.unit, preset.dpi);
      const nextPxH = toPixels(preset.height, preset.unit, preset.dpi);
      setCrop(computeAspectCrop(image.width, image.height, nextPxW / Math.max(1, nextPxH)));
    }
  };

  const processPhoto = useCallback(async () => {
    if (!image) return;
    try {
      const canvas = renderToCanvas(image.bitmap, {
        targetWidth: targetPxW,
        targetHeight: targetPxH,
        crop,
        backgroundColor,
      });

      const compressed = await compressCanvasToTarget(canvas, {
        format,
        targetMaxKB: targetMaxKB === "" ? undefined : targetMaxKB,
        initialQuality: quality,
        dpi,
        originalSizeBytes: image.originalSize,
      });

      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return compressed;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Processing failed.");
    }
  }, [image, targetPxW, targetPxH, crop, backgroundColor, format, targetMaxKB, quality, dpi]);

  useEffect(() => {
    if (!image) return;
    const timer = setTimeout(() => {
      void processPhoto();
    }, 120);
    return () => clearTimeout(timer);
  }, [image, processPhoto]);

  const ext = format === "image/png" ? "png" : "jpg";
  const outputFilename = `passport-photo-${targetPxW}x${targetPxH}.${ext}`;

  return (
    <div className="space-y-6">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept="image/jpeg,image/png,image/webp"
        label="Upload portrait photograph"
        hint="Supports JPG, JPEG, PNG. Create single passport-style photos or an A4 printable sheet."
        error={error}
      />

      <PresetSelector
        presets={PASSPORT_PHOTO_PRESETS}
        selectedId={selectedPresetId}
        onSelect={handlePresetSelect}
      />

      {image && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="space-y-4">
              <CropEditor
                image={image}
                targetAspect={targetAspect}
                crop={crop}
                onChange={setCrop}
                showFaceGuide={showFaceGuide}
              />

              <div className="flex items-center justify-between border border-black bg-background px-3 py-2 font-mono text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showFaceGuide}
                    onChange={(e) => setShowFaceGuide(e.target.checked)}
                    className="accent-black"
                  />
                  <span>Show face-positioning guide</span>
                </label>
                <span className="text-[10px] text-muted-foreground">
                  {photoWidthMm} × {photoHeightMm} mm
                </span>
              </div>

              <BackgroundSelector
                value={backgroundColor}
                onChange={setBackgroundColor}
              />

              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="w-full border border-black bg-secondary px-3 py-2 font-mono text-xs font-bold uppercase flex items-center justify-between"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Sliders size={13} /> Advanced Dimensions, DPI & Compression
                </span>
                {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>

              {showAdvanced && (
                <div className="space-y-3">
                  <DimensionControls
                    width={width}
                    height={height}
                    unit={unit}
                    dpi={dpi}
                    lockAspect={lockAspect}
                    onWidthChange={(w) => {
                      if (lockAspect && width > 0) setHeight(Number(((w * height) / width).toFixed(2)));
                      setWidth(w);
                      setSelectedPresetId("passport-photo-custom");
                    }}
                    onHeightChange={(h) => {
                      if (lockAspect && height > 0) setWidth(Number(((h * width) / height).toFixed(2)));
                      setHeight(h);
                      setSelectedPresetId("passport-photo-custom");
                    }}
                    onUnitChange={(u) => {
                      setUnit(u);
                      setSelectedPresetId("passport-photo-custom");
                    }}
                    onDpiChange={(d) => {
                      setDpi(d);
                      setSelectedPresetId("passport-photo-custom");
                    }}
                    onToggleLock={() => setLockAspect((v) => !v)}
                  />

                  <CompressionControls
                    format={format}
                    allowedFormats={["image/jpeg", "image/png"]}
                    targetMaxKB={targetMaxKB}
                    quality={quality}
                    onFormatChange={setFormat}
                    onTargetMaxKBChange={setTargetMaxKB}
                    onQualityChange={setQuality}
                  />
                </div>
              )}
            </div>

            <DownloadPanel
              original={image}
              result={result}
              filename={outputFilename}
              onDownload={() => result && triggerBlobDownload(result.blob, outputFilename)}
            />
          </div>

          <PrintSheetGenerator
            result={result}
            photoWidthMm={photoWidthMm}
            photoHeightMm={photoHeightMm}
          />
        </div>
      )}
    </div>
  );
}
