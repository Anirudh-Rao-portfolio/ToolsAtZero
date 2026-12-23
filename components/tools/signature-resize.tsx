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
import { SIGNATURE_PRESETS } from "@/lib/document-tools/presets/signature";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import { toPixels } from "@/lib/document-tools/image/image-dimensions";
import { detectContentBounds } from "@/lib/document-tools/image/image-crop";
import { renderToCanvas } from "@/lib/document-tools/image/image-resize";
import { applyToneAndBackground } from "@/lib/document-tools/image/image-background";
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

export default function SignatureResizeTool() {
  const defaultPreset = SIGNATURE_PRESETS[0];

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

  const [toneMode, setToneMode] = useState<"original" | "grayscale" | "bw">("original");
  const [brightness, setBrightness] = useState<number>(0);
  const [contrast, setContrast] = useState<number>(15);
  const [previewBg, setPreviewBg] = useState<"white" | "checker">("white");
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, width: 100, height: 100 });
  const [result, setResult] = useState<CompressionResult | null>(null);

  const targetPxW = toPixels(width, unit, dpi);
  const targetPxH = toPixels(height, unit, dpi);
  const targetAspect = targetPxW / Math.max(1, targetPxH);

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
      const bounds = detectContentBounds(loaded.bitmap, { padding: 14 });
      setCrop(bounds);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load signature.");
    }
  };

  const handleAutoTrim = () => {
    if (!image) return;
    setCrop(detectContentBounds(image.bitmap, { padding: 14 }));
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
    if (preset.defaultBackgroundColor === "transparent") {
      setPreviewBg("checker");
    } else {
      setPreviewBg("white");
    }
    if (preset.id === "utiitsl-signature") {
      setToneMode("bw");
    }
  };

  const processSignature = useCallback(async () => {
    if (!image) return;
    try {
      const isTransparent = backgroundColor === "transparent" && format === "image/png";
      const baseCanvas = renderToCanvas(image.bitmap, {
        targetWidth: targetPxW,
        targetHeight: targetPxH,
        crop,
        backgroundColor: isTransparent ? null : backgroundColor === "transparent" ? "#FFFFFF" : backgroundColor,
        fit: "contain", // Preserve original signature proportions without stretching
      });

      const toned = applyToneAndBackground(baseCanvas, {
        mode: toneMode,
        brightness,
        contrast,
        transparentBackground: isTransparent,
        backgroundColor: isTransparent ? "#FFFFFF" : backgroundColor,
      });

      const compressed = await compressCanvasToTarget(toned, {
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
      setError(err instanceof Error ? err.message : "Failed to process signature.");
    }
  }, [
    image,
    targetPxW,
    targetPxH,
    crop,
    backgroundColor,
    format,
    toneMode,
    brightness,
    contrast,
    targetMaxKB,
    quality,
    dpi,
  ]);

  useEffect(() => {
    if (!image) return;
    const timer = setTimeout(() => {
      void processSignature();
    }, 120);
    return () => clearTimeout(timer);
  }, [image, processSignature]);

  const handleBackgroundChange = (val: string) => {
    setBackgroundColor(val);
    if (val === "transparent") {
      setFormat("image/png");
      setPreviewBg("checker");
    } else {
      setPreviewBg("white");
    }
  };

  const ext = format === "image/png" ? "png" : "jpg";
  const outputFilename = `signature-${targetPxW}x${targetPxH}.${ext}`;

  return (
    <div className="space-y-6">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept="image/jpeg,image/png,image/webp"
        label="Upload handwritten signature image"
        hint="Supports JPG, JPEG, PNG. Automatically trims surrounding empty margins while preserving proportions."
        error={error}
      />

      <PresetSelector
        presets={SIGNATURE_PRESETS}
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
              onAutoDetectBounds={handleAutoTrim}
            />

            {/* Tone & Contrast Quick Controls */}
            <div className="border border-black bg-background p-3 space-y-3">
              <span className="block font-mono text-xs font-bold uppercase">
                Ink Clarity & Tone
              </span>

              <div className="grid grid-cols-3 gap-2 font-mono text-[11px]">
                {(["original", "grayscale", "bw"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setToneMode(m)}
                    className={`border border-black py-1.5 uppercase font-bold ${
                      toneMode === m ? "bg-black text-white" : "bg-background hover:bg-secondary"
                    }`}
                  >
                    {m === "bw" ? "B & W" : m}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-[10px]">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="uppercase text-muted-foreground">Brightness</span>
                    <span className="font-bold">{brightness}</span>
                  </div>
                  <input
                    type="range"
                    min={-60}
                    max={60}
                    value={brightness}
                    onChange={(e) => setBrightness(parseInt(e.target.value, 10))}
                    className="w-full accent-black"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="uppercase text-muted-foreground">Contrast</span>
                    <span className="font-bold">{contrast}</span>
                  </div>
                  <input
                    type="range"
                    min={-50}
                    max={80}
                    value={contrast}
                    onChange={(e) => setContrast(parseInt(e.target.value, 10))}
                    className="w-full accent-black"
                  />
                </div>
              </div>
            </div>

            <BackgroundSelector
              value={backgroundColor}
              allowTransparent
              presets={[
                { label: "White", value: "#FFFFFF" },
                { label: "Off-White", value: "#FAFAFA" },
              ]}
              onChange={handleBackgroundChange}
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
                    setSelectedPresetId("signature-custom");
                  }}
                  onHeightChange={(h) => {
                    if (lockAspect && height > 0) setWidth(Number(((h * width) / height).toFixed(2)));
                    setHeight(h);
                    setSelectedPresetId("signature-custom");
                  }}
                  onUnitChange={(u) => {
                    setUnit(u);
                    setSelectedPresetId("signature-custom");
                  }}
                  onDpiChange={(d) => {
                    setDpi(d);
                    setSelectedPresetId("signature-custom");
                  }}
                  onToggleLock={() => setLockAspect((v) => !v)}
                />

                <CompressionControls
                  format={format}
                  allowedFormats={["image/jpeg", "image/png"]}
                  targetMaxKB={targetMaxKB}
                  quality={quality}
                  onFormatChange={(f) => {
                    setFormat(f);
                    if (f === "image/jpeg" && backgroundColor === "transparent") {
                      setBackgroundColor("#FFFFFF");
                      setPreviewBg("white");
                    }
                  }}
                  onTargetMaxKBChange={setTargetMaxKB}
                  onQualityChange={setQuality}
                />
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between border border-black bg-secondary/40 px-3 py-2 font-mono text-[11px]">
              <span className="font-bold uppercase">Preview Backdrop</span>
              <div className="flex border border-black">
                <button
                  type="button"
                  onClick={() => setPreviewBg("white")}
                  className={`px-2 py-0.5 text-[10px] font-bold uppercase ${
                    previewBg === "white" ? "bg-black text-white" : "bg-background"
                  }`}
                >
                  White
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewBg("checker")}
                  className={`px-2 py-0.5 text-[10px] font-bold uppercase border-l border-black ${
                    previewBg === "checker" ? "bg-black text-white" : "bg-background"
                  }`}
                >
                  Transparent
                </button>
              </div>
            </div>

            <DownloadPanel
              original={image}
              result={result}
              filename={outputFilename}
              previewBg={previewBg}
              onDownload={() => result && triggerBlobDownload(result.blob, outputFilename)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
