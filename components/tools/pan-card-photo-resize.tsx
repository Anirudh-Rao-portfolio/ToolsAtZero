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
import { PAN_PHOTO_PRESETS } from "@/lib/document-tools/presets/pan-photo";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import { toPixels } from "@/lib/document-tools/image/image-dimensions";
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
import { ChevronDown, ChevronUp, Sliders } from "lucide-react";

export default function PanCardPhotoResizeTool() {
  const defaultPreset = PAN_PHOTO_PRESETS[0];

  const [image, setImage] = useState<LoadedImage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string>(defaultPreset.id);

  const [width, setWidth] = useState<number>(defaultPreset.width);
  const [height, setHeight] = useState<number>(defaultPreset.height);
  const [unit, setUnit] = useState<DimensionUnit>(defaultPreset.unit);
  const [dpi, setDpi] = useState<number>(defaultPreset.dpi);
  const [lockAspect, setLockAspect] = useState<boolean>(true);

  const [format, setFormat] = useState<OutputFormat>(defaultPreset.defaultFormat);
  const [targetMaxKB, setTargetMaxKB] = useState<number | "">(defaultPreset.maxFileSizeKB ?? 50);
  const [quality, setQuality] = useState<number>(0.92);
  const [backgroundColor, setBackgroundColor] = useState<string>(defaultPreset.defaultBackgroundColor);
  const [showFaceGuide, setShowFaceGuide] = useState<boolean>(true);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, width: 100, height: 100 });
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [processing, setProcessing] = useState<boolean>(false);

  const targetPxW = toPixels(width, unit, dpi);
  const targetPxH = toPixels(height, unit, dpi);
  const targetAspect = targetPxW / Math.max(1, targetPxH);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      releaseLoadedImage(image);
    };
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
      setError(err instanceof Error ? err.message : "Failed to load image.");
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

  const processImage = useCallback(async () => {
    if (!image) return;
    setProcessing(true);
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
    } finally {
      setProcessing(false);
    }
  }, [image, targetPxW, targetPxH, crop, backgroundColor, format, targetMaxKB, quality, dpi]);

  useEffect(() => {
    if (!image) return;
    const timer = setTimeout(() => {
      void processImage();
    }, 120);
    return () => clearTimeout(timer);
  }, [image, processImage]);

  const handleWidthChange = (newW: number) => {
    if (lockAspect && width > 0) {
      const ratio = height / width;
      setHeight(Number((newW * ratio).toFixed(2)));
    }
    setWidth(newW);
    setSelectedPresetId("pan-photo-custom");
  };

  const handleHeightChange = (newH: number) => {
    if (lockAspect && height > 0) {
      const ratio = width / height;
      setWidth(Number((newH * ratio).toFixed(2)));
    }
    setHeight(newH);
    setSelectedPresetId("pan-photo-custom");
  };

  const ext = format === "image/png" ? "png" : "jpg";
  const outputFilename = `pan-photo-${targetPxW}x${targetPxH}.${ext}`;

  return (
    <div className="space-y-6">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept="image/jpeg,image/png,image/webp"
        label="Upload photograph for PAN card"
        hint="Supports JPG, JPEG, PNG. Recommended: clear front-facing portrait on plain light background."
        error={error}
      />

      <PresetSelector
        presets={PAN_PHOTO_PRESETS}
        selectedId={selectedPresetId}
        onSelect={handlePresetSelect}
      />

      {image && (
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
                <span>Show face-framing guide</span>
              </label>
              <span className="text-[10px] text-muted-foreground">
                {processing ? "Updating..." : `${targetPxW} × ${targetPxH} px`}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="w-full border border-black bg-secondary px-3 py-2 font-mono text-xs font-bold uppercase flex items-center justify-between"
            >
              <span className="inline-flex items-center gap-1.5">
                <Sliders size={13} /> Advanced Dimension, DPI & Compression Settings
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
                  onWidthChange={handleWidthChange}
                  onHeightChange={handleHeightChange}
                  onUnitChange={(u) => {
                    setUnit(u);
                    setSelectedPresetId("pan-photo-custom");
                  }}
                  onDpiChange={(d) => {
                    setDpi(d);
                    setSelectedPresetId("pan-photo-custom");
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

                <BackgroundSelector
                  value={backgroundColor}
                  onChange={setBackgroundColor}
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
      )}
    </div>
  );
}
