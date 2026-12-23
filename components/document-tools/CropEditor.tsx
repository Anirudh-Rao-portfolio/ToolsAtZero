"use client";

import { useEffect, useRef, useState } from "react";
import type { CropRect, LoadedImage } from "@/lib/document-tools/types";
import { clampCropRect, computeAspectCrop } from "@/lib/document-tools/image/image-crop";
import { RotateCcw, ZoomIn, ZoomOut, Move } from "lucide-react";

interface CropEditorProps {
  image: LoadedImage;
  targetAspect: number;
  crop: CropRect;
  onChange: (crop: CropRect) => void;
  showFaceGuide?: boolean;
  onAutoDetectBounds?: () => void;
}

export function CropEditor({
  image,
  targetAspect,
  crop,
  onChange,
  showFaceGuide = false,
  onAutoDetectBounds,
}: CropEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; cropX: number; cropY: number } | null>(null);

  // Draw preview canvas with darkened outside region + optional face guide
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const maxPreviewW = 420;
    const maxPreviewH = 340;
    const scale = Math.min(maxPreviewW / image.width, maxPreviewH / image.height, 1);

    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image.bitmap, 0, 0, canvas.width, canvas.height);

    // Darken outside crop
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cx = crop.x * scale;
    const cy = crop.y * scale;
    const cw = crop.width * scale;
    const ch = crop.height * scale;

    ctx.save();
    ctx.beginPath();
    ctx.rect(cx, cy, cw, ch);
    ctx.clip();
    ctx.drawImage(image.bitmap, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    // Crop border
    ctx.strokeStyle = "#E6FF00";
    ctx.lineWidth = 2;
    ctx.strokeRect(cx, cy, cw, ch);

    // Optional face-positioning guidance (clearly guidance-only)
    if (showFaceGuide) {
      ctx.save();
      ctx.strokeStyle = "rgba(230, 255, 0, 0.8)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.ellipse(
        cx + cw / 2,
        cy + ch * 0.42,
        cw * 0.28,
        ch * 0.3,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();

      // Eye-line
      ctx.beginPath();
      ctx.moveTo(cx + cw * 0.15, cy + ch * 0.4);
      ctx.lineTo(cx + cw * 0.85, cy + ch * 0.4);
      ctx.stroke();
      ctx.restore();
    }
  }, [image, crop, showFaceGuide]);

  const handleZoomChange = (newZoom: number) => {
    const clampedZoom = Math.max(1, Math.min(3, newZoom));
    setZoom(clampedZoom);

    const base = computeAspectCrop(image.width, image.height, targetAspect);
    const newW = Math.max(20, Math.round(base.width / clampedZoom));
    const newH = Math.max(20, Math.round(base.height / clampedZoom));
    const centerX = crop.x + crop.width / 2;
    const centerY = crop.y + crop.height / 2;

    onChange(
      clampCropRect(
        {
          x: centerX - newW / 2,
          y: centerY - newH / 2,
          width: newW,
          height: newH,
        },
        image.width,
        image.height
      )
    );
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      cropX: crop.x,
      cropY: crop.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragging || !dragStartRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = image.width / rect.width;
    const scaleY = image.height / rect.height;

    const dx = (e.clientX - dragStartRef.current.x) * scaleX;
    const dy = (e.clientY - dragStartRef.current.y) * scaleY;

    onChange(
      clampCropRect(
        {
          x: dragStartRef.current.cropX + dx,
          y: dragStartRef.current.cropY + dy,
          width: crop.width,
          height: crop.height,
        },
        image.width,
        image.height
      )
    );
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleReset = () => {
    setZoom(1);
    onChange(computeAspectCrop(image.width, image.height, targetAspect));
  };

  return (
    <div className="border border-black bg-secondary/40 p-3 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-bold uppercase flex items-center gap-1.5">
          <Move size={13} /> Drag frame to reposition
        </span>
        <div className="flex items-center gap-2">
          {onAutoDetectBounds && (
            <button
              type="button"
              onClick={onAutoDetectBounds}
              className="border border-black bg-accent px-2 py-1 font-mono text-[10px] font-bold uppercase hover:bg-black hover:text-white transition-colors"
            >
              Auto-Trim Whitespace
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="border border-black bg-background px-2 py-1 font-mono text-[10px] font-bold uppercase inline-flex items-center gap-1 hover:bg-secondary"
          >
            <RotateCcw size={11} /> Reset
          </button>
        </div>
      </div>

      <div className="flex justify-center bg-black/5 p-2 border border-black/20">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="cursor-move touch-none max-w-full h-auto"
        />
      </div>

      <div className="flex items-center gap-2 font-mono text-[11px]">
        <ZoomOut size={14} className="shrink-0" />
        <input
          type="range"
          min={1}
          max={3}
          step={0.05}
          value={zoom}
          onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
          aria-label="Crop zoom"
          className="w-full accent-black"
        />
        <ZoomIn size={14} className="shrink-0" />
        <span className="w-10 text-right font-bold">{zoom.toFixed(1)}×</span>
      </div>

      {showFaceGuide && (
        <p className="font-mono text-[10px] text-muted-foreground">
          Dashed oval is visual framing guidance only — not official biometric validation.
        </p>
      )}
    </div>
  );
}
