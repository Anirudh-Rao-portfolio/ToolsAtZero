"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Upload,
  Paintbrush,
  Eraser,
  Stamp,
  Hand,
  RotateCcw,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Trash2,
  Download,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  Sliders,
  CheckCircle2,
  XCircle,
  Eye,
  Crosshair,
} from "lucide-react";
import { validateImageFile, ValidationResult } from "@/lib/inpainting/file-validator";
import { InpaintWorkerController } from "@/lib/inpainting/worker-bridge";
import { exportEditedImage, ExportOptions } from "@/lib/inpainting/export-manager";
import { EditorMode, CloneSource, InpaintAlgorithm, HistoryState } from "@/lib/inpainting/types";
import { TrustBadge } from "@/components/trust-badge";

export default function ImageWatermarkRemoverTool() {
  // File & Image States
  const [file, setFile] = useState<File | null>(null);
  const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Editor Mode & Tools
  const [mode, setMode] = useState<EditorMode>("brush");
  const [brushSize, setBrushSize] = useState<number>(24);
  const [cloneSoftness, setCloneSoftness] = useState<number>(30); // 0-100%
  const [cloneSource, setCloneSource] = useState<CloneSource | null>(null);
  const [isSelectingCloneSource, setIsSelectingCloneSource] = useState<boolean>(false);

  // Inpainting Algorithm Settings
  const [algorithm, setAlgorithm] = useState<InpaintAlgorithm>("telea");
  const [inpaintRadius, setInpaintRadius] = useState<number>(6);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingProgress, setProcessingProgress] = useState<number>(0);
  const [processingStatus, setProcessingStatus] = useState<string>("");

  // Viewport / Zoom & Pan
  const [zoom, setZoom] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const panStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Comparison & View
  const [comparisonMode, setComparisonMode] = useState<"edit" | "split" | "original">("edit");
  const [splitSliderPos, setSplitSliderPos] = useState<number>(50); // 0-100%
  const [isDraggingSplit, setIsDraggingSplit] = useState<boolean>(false);

  // History Stacks (Undo/Redo for Image Edits)
  const [undoStack, setUndoStack] = useState<HistoryState[]>([]);
  const [redoStack, setRedoStack] = useState<HistoryState[]>([]);
  const [maskHasPixels, setMaskHasPixels] = useState<boolean>(false);

  // Export Settings
  const [exportFormat, setExportFormat] = useState<"png" | "jpeg">("png");
  const [jpegQuality, setJpegQuality] = useState<number>(92);
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string | null>(null);

  // Canvas Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const imageCanvasRef = useRef<HTMLCanvasElement>(null); // Displays base image
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);  // Displays mask overlay
  const cursorCanvasRef = useRef<HTMLCanvasElement>(null); // Hover brush cursor

  // Drawing state refs
  const isDrawingRef = useRef<boolean>(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const cloneDragStartDestRef = useRef<{ x: number; y: number } | null>(null);
  const workerControllerRef = useRef<InpaintWorkerController | null>(null);

  // Initialize Worker Controller
  useEffect(() => {
    workerControllerRef.current = new InpaintWorkerController();
    return () => {
      if (workerControllerRef.current) {
        workerControllerRef.current.cancel();
      }
    };
  }, []);

  // Update Mask pixel count indicator
  const checkMaskPixels = useCallback(() => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const ctx = maskCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
    const data = imgData.data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 20) {
        setMaskHasPixels(true);
        return;
      }
    }
    setMaskHasPixels(false);
  }, []);

  // Fit image to viewport container
  const fitToView = useCallback(() => {
    if (!originalImage || !containerRef.current) return;
    const container = containerRef.current;
    const padding = 40;
    const availableW = container.clientWidth - padding;
    const availableH = container.clientHeight - padding;
    if (availableW <= 0 || availableH <= 0) return;

    const scaleW = availableW / originalImage.naturalWidth;
    const scaleH = availableH / originalImage.naturalHeight;
    const newZoom = Math.min(1, Math.min(scaleW, scaleH));

    setZoom(Number(Math.max(0.1, newZoom).toFixed(2)));
    setPanOffset({ x: 0, y: 0 });
  }, [originalImage]);

  // Load Image into State
  const loadImage = useCallback((img: HTMLImageElement, filename: string = "image.png") => {
    setValidationError(null);
    setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
    setOriginalImage(img);
  }, []);

  // Sync canvas contents whenever originalImage changes or mounts
  useEffect(() => {
    if (!originalImage) return;

    const imgCanvas = imageCanvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!imgCanvas || !maskCanvas) return;

    imgCanvas.width = originalImage.naturalWidth;
    imgCanvas.height = originalImage.naturalHeight;
    maskCanvas.width = originalImage.naturalWidth;
    maskCanvas.height = originalImage.naturalHeight;

    const imgCtx = imgCanvas.getContext("2d", { willReadFrequently: true });
    const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });

    if (imgCtx) {
      imgCtx.clearRect(0, 0, originalImage.naturalWidth, originalImage.naturalHeight);
      imgCtx.drawImage(originalImage, 0, 0);
    }
    if (maskCtx) {
      maskCtx.clearRect(0, 0, originalImage.naturalWidth, originalImage.naturalHeight);
    }

    setMaskHasPixels(false);
    setUndoStack([]);
    setRedoStack([]);
    setCloneSource(null);

    const timer = setTimeout(() => {
      fitToView();
    }, 60);
    return () => clearTimeout(timer);
  }, [originalImage, fitToView]);

  // Handle User File Upload
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setValidationError(null);
    const validation: ValidationResult = await validateImageFile(selectedFile);
    if (!validation.valid) {
      setValidationError(validation.error || "Invalid file format or corrupted image.");
      return;
    }

    setFile(selectedFile);
    const url = URL.createObjectURL(selectedFile);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      loadImage(img, selectedFile.name);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setValidationError("Failed to decode image data into browser memory.");
    };
    img.src = url;
  };

  // Drag and Drop handlers
  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFile = e.dataTransfer.files?.[0];
    if (!droppedFile) return;

    const validation: ValidationResult = await validateImageFile(droppedFile);
    if (!validation.valid) {
      setValidationError(validation.error || "Invalid file format or corrupted image.");
      return;
    }

    setFile(droppedFile);
    const url = URL.createObjectURL(droppedFile);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      loadImage(img, droppedFile.name);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setValidationError("Failed to decode dropped image file.");
    };
    img.src = url;
  };

  // Load Built-in Demo Samples
  const loadSampleImage = (type: "corner-stamp" | "gradient" | "pattern") => {
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 400;
    const ctx = canvas.getContext("2d")!;

    if (type === "gradient") {
      // Smooth sunset gradient
      const grad = ctx.createLinearGradient(0, 0, 600, 400);
      grad.addColorStop(0, "#ff7e5f");
      grad.addColorStop(0.5, "#feb47b");
      grad.addColorStop(1, "#86a8e7");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 600, 400);

      // Add watermark stamp in bottom right
      ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
      ctx.font = "bold 24px monospace";
      ctx.fillText("© 2024 WATERMARK", 340, 360);
      ctx.strokeStyle = "rgba(0, 0, 0, 0.4)";
      ctx.lineWidth = 1;
      ctx.strokeText("© 2024 WATERMARK", 340, 360);
    } else if (type === "corner-stamp") {
      // Clean sky and mountains
      ctx.fillStyle = "#68d8d6";
      ctx.fillRect(0, 0, 600, 250);
      ctx.fillStyle = "#07b1ca";
      ctx.fillRect(0, 250, 600, 150);

      // Mountains
      ctx.fillStyle = "#2d3142";
      ctx.beginPath();
      ctx.moveTo(50, 250);
      ctx.lineTo(200, 100);
      ctx.lineTo(350, 250);
      ctx.fill();

      // Top corner date stamp watermark
      ctx.fillStyle = "#e63946";
      ctx.font = "bold 20px monospace";
      ctx.fillText("2023.11.08 REC", 40, 50);
    } else {
      // Textured wood/stone tile background
      for (let x = 0; x < 600; x += 40) {
        for (let y = 0; y < 400; y += 40) {
          ctx.fillStyle = (x / 40 + y / 40) % 2 === 0 ? "#e5e5e5" : "#f2f2f2";
          ctx.fillRect(x, y, 40, 40);
        }
      }
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.font = "bold 32px sans-serif";
      ctx.fillText("PROOF SAMPLE", 180, 210);
    }

    const dataUrl = canvas.toDataURL("image/png");
    const img = new Image();
    img.onload = () => {
      loadImage(img, `sample-${type}.png`);
    };
    img.src = dataUrl;
  };

  // Push Snapshot to Undo History
  const pushUndoSnapshot = (description: string) => {
    const imgCanvas = imageCanvasRef.current;
    if (!imgCanvas) return;
    const ctx = imgCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const snapshot = ctx.getImageData(0, 0, imgCanvas.width, imgCanvas.height);
    setUndoStack((prev) => [...prev, { imageData: snapshot, description }]);
    setRedoStack([]); // Clear redo stack on new action
  };

  // Perform Undo
  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const imgCanvas = imageCanvasRef.current;
    if (!imgCanvas) return;
    const ctx = imgCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    // Current state to redo stack
    const current = ctx.getImageData(0, 0, imgCanvas.width, imgCanvas.height);
    setRedoStack((prev) => [...prev, { imageData: current, description: "Undo step" }]);

    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, prev.length - 1));
    ctx.putImageData(previous.imageData, 0, 0);
  };

  // Perform Redo
  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const imgCanvas = imageCanvasRef.current;
    if (!imgCanvas) return;
    const ctx = imgCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const current = ctx.getImageData(0, 0, imgCanvas.width, imgCanvas.height);
    setUndoStack((prev) => [...prev, { imageData: current, description: "Redo step" }]);

    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, prev.length - 1));
    ctx.putImageData(next.imageData, 0, 0);
  };

  // Reset to Original Image
  const handleReset = () => {
    if (!originalImage || !imageCanvasRef.current || !maskCanvasRef.current) return;
    pushUndoSnapshot("Before full reset");
    const imgCtx = imageCanvasRef.current.getContext("2d", { willReadFrequently: true });
    const maskCtx = maskCanvasRef.current.getContext("2d", { willReadFrequently: true });
    if (imgCtx) {
      imgCtx.clearRect(0, 0, originalImage.naturalWidth, originalImage.naturalHeight);
      imgCtx.drawImage(originalImage, 0, 0);
    }
    if (maskCtx) {
      maskCtx.clearRect(0, 0, originalImage.naturalWidth, originalImage.naturalHeight);
    }
    setMaskHasPixels(false);
    setCloneSource(null);
  };

  // Clear Selection Mask
  const handleClearMask = () => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
    if (maskCtx) {
      maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
    }
    setMaskHasPixels(false);
  };

  // Coordinate Conversion: Viewport Mouse -> Original Image Coordinates
  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>): { x: number; y: number } | null => {
    const canvas = imageCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX;
    const clientY = e.clientY;

    const relX = (clientX - rect.left) / zoom;
    const relY = (clientY - rect.top) / zoom;

    return {
      x: Math.round(Math.max(0, Math.min(canvas.width - 1, relX))),
      y: Math.round(Math.max(0, Math.min(canvas.height - 1, relY))),
    };
  };

  // Clone Stamp: Paint copied pixels with softness feathering
  const applyCloneStampStroke = (
    destX: number,
    destY: number,
    srcStart: CloneSource,
    destStart: { x: number; y: number }
  ) => {
    const imgCanvas = imageCanvasRef.current;
    if (!imgCanvas) return;
    const ctx = imgCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const width = imgCanvas.width;
    const height = imgCanvas.height;
    const r = Math.max(1, Math.round(brushSize / 2));

    // Source offset
    const offsetX = srcStart.x - destStart.x;
    const offsetY = srcStart.y - destStart.y;

    const curSrcX = destX + offsetX;
    const curSrcY = destY + offsetY;

    // Bounding box of destination stamp
    const startX = Math.max(0, destX - r);
    const startY = Math.max(0, destY - r);
    const endX = Math.min(width - 1, destX + r);
    const endY = Math.min(height - 1, destY + r);

    const subW = endX - startX + 1;
    const subH = endY - startY + 1;
    if (subW <= 0 || subH <= 0) return;

    const destImgData = ctx.getImageData(startX, startY, subW, subH);
    const destPixels = destImgData.data;

    // Hardness factor: 0% softness = 1.0 hardness, 100% softness = 0.0 hardness
    const hardness = Math.max(0.01, 1 - cloneSoftness / 100);

    for (let py = startY; py <= endY; py++) {
      const sy = py + offsetY;
      if (sy < 0 || sy >= height) continue;

      for (let px = startX; px <= endX; px++) {
        const sx = px + offsetX;
        if (sx < 0 || sx >= width) continue;

        const distSq = (px - destX) * (px - destX) + (py - destY) * (py - destY);
        if (distSq > r * r) continue;

        const normDist = Math.sqrt(distSq) / r;
        let alpha = 1.0;
        if (normDist > hardness) {
          // Feathered falloff
          alpha = 1.0 - (normDist - hardness) / (1.0 - hardness);
          alpha = Math.max(0, Math.min(1, alpha));
        }

        // Sample source pixel
        const srcData = ctx.getImageData(sx, sy, 1, 1).data;
        const dIdx = ((py - startY) * subW + (px - startX)) * 4;

        destPixels[dIdx] = Math.round(destPixels[dIdx] * (1 - alpha) + srcData[0] * alpha);
        destPixels[dIdx + 1] = Math.round(destPixels[dIdx + 1] * (1 - alpha) + srcData[1] * alpha);
        destPixels[dIdx + 2] = Math.round(destPixels[dIdx + 2] * (1 - alpha) + srcData[2] * alpha);
      }
    }

    ctx.putImageData(destImgData, startX, startY);
  };

  // Mouse Down: Start Drawing / Clone / Pan
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (comparisonMode !== "edit") return;

    // Middle click or Pan mode
    if (e.button === 1 || mode === "pan") {
      setIsPanning(true);
      panStartRef.current = { x: e.clientX - panOffset.x, y: e.clientY - panOffset.y };
      return;
    }

    const coords = getCanvasCoords(e);
    if (!coords) return;

    // Alt + Click or Selecting Clone Source mode
    if (e.altKey || (mode === "clone" && isSelectingCloneSource)) {
      setCloneSource({ x: coords.x, y: coords.y, active: true });
      setIsSelectingCloneSource(false);
      return;
    }

    if (mode === "clone") {
      if (!cloneSource) {
        setIsSelectingCloneSource(true);
        return;
      }
      pushUndoSnapshot("Clone stamp stroke");
      isDrawingRef.current = true;
      cloneDragStartDestRef.current = { x: coords.x, y: coords.y };
      applyCloneStampStroke(coords.x, coords.y, cloneSource, coords);
      return;
    }

    // Brush or Eraser selection mode
    isDrawingRef.current = true;
    lastPointRef.current = coords;

    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
    if (!maskCtx) return;

    maskCtx.lineWidth = brushSize;
    maskCtx.lineCap = "round";
    maskCtx.lineJoin = "round";

    if (mode === "eraser") {
      maskCtx.globalCompositeOperation = "destination-out";
      maskCtx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      maskCtx.globalCompositeOperation = "source-over";
      maskCtx.strokeStyle = "rgba(255, 0, 70, 0.55)"; // High visibility mask color
    }

    maskCtx.beginPath();
    maskCtx.arc(coords.x, coords.y, brushSize / 2, 0, Math.PI * 2);
    maskCtx.fillStyle = mode === "eraser" ? "rgba(0,0,0,1)" : "rgba(255, 0, 70, 0.55)";
    maskCtx.fill();
    checkMaskPixels();
  };

  // Mouse Move: Draw stroke or Pan
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isPanning) {
      setPanOffset({
        x: e.clientX - panStartRef.current.x,
        y: e.clientY - panStartRef.current.y,
      });
      return;
    }

    const coords = getCanvasCoords(e);
    if (!coords) return;

    if (!isDrawingRef.current) return;

    if (mode === "clone" && cloneSource && cloneDragStartDestRef.current) {
      applyCloneStampStroke(coords.x, coords.y, cloneSource, cloneDragStartDestRef.current);
      return;
    }

    if (mode === "brush" || mode === "eraser") {
      const maskCanvas = maskCanvasRef.current;
      if (!maskCanvas) return;
      const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
      if (!maskCtx || !lastPointRef.current) return;

      maskCtx.beginPath();
      maskCtx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      maskCtx.lineTo(coords.x, coords.y);
      maskCtx.stroke();
      lastPointRef.current = coords;
      checkMaskPixels();
    }
  };

  // Mouse Up: Finish Stroke
  const handleMouseUp = () => {
    isDrawingRef.current = false;
    setIsPanning(false);
    lastPointRef.current = null;
    cloneDragStartDestRef.current = null;
    checkMaskPixels();
  };

  // Execute Traditional Non-AI Inpainting
  const handleExecuteInpaint = async () => {
    if (!imageCanvasRef.current || !maskCanvasRef.current || !workerControllerRef.current) return;
    if (isProcessing) return;

    const imgCanvas = imageCanvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    const imgCtx = imgCanvas.getContext("2d", { willReadFrequently: true });
    const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
    if (!imgCtx || !maskCtx) return;

    // Extract mask binary map (1 for mask, 0 for clear)
    const maskImgData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
    const maskPixels = maskImgData.data;
    const binaryMask = new Uint8Array(maskCanvas.width * maskCanvas.height);
    let count = 0;

    for (let i = 0; i < binaryMask.length; i++) {
      if (maskPixels[i * 4 + 3] > 20) {
        binaryMask[i] = 1;
        count++;
      }
    }

    if (count === 0) {
      setValidationError("No watermark area selected. Paint over the watermark with the brush first.");
      return;
    }

    setValidationError(null);
    setIsProcessing(true);
    setProcessingProgress(0);
    setProcessingStatus(`Initializing ${algorithm === "telea" ? "Fast Marching" : "Navier-Stokes"} algorithm...`);
    pushUndoSnapshot("Before inpainting watermark");

    const currentImageData = imgCtx.getImageData(0, 0, imgCanvas.width, imgCanvas.height);

    try {
      const result = await workerControllerRef.current.processInpaint(
        currentImageData,
        binaryMask,
        {
          algorithm,
          radius: inpaintRadius,
          iterations: 80,
          onProgress: (p) => {
            setProcessingProgress(p);
            setProcessingStatus(`Reconstructing pixels... ${p}%`);
          },
        }
      );

      if (result.success && result.imageData) {
        imgCtx.putImageData(result.imageData, 0, 0);
        // Clear mask after successful reconstruction
        maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
        setMaskHasPixels(false);
        setProcessingStatus(`Complete! Reconstructed ${result.pixelsReconstructed.toLocaleString()} pixels in ${result.executionTimeMs}ms.`);
      } else {
        setValidationError(result.error || "Inpainting processing failed.");
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") {
        setProcessingStatus("Inpainting cancelled.");
      } else {
        setValidationError(err instanceof Error ? err.message : "Inpainting failed.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  // Cancel Inpainting Execution
  const handleCancelInpaint = () => {
    if (workerControllerRef.current) {
      workerControllerRef.current.cancel();
      setIsProcessing(false);
      setProcessingStatus("Cancelled by user.");
    }
  };

  // Handle Export
  const handleExport = async () => {
    if (!imageCanvasRef.current) return;
    const ctx = imageCanvasRef.current.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, imageCanvasRef.current.width, imageCanvasRef.current.height);

    const options: ExportOptions = {
      format: exportFormat,
      quality: jpegQuality / 100,
      filename: `toolsatzero-watermark-removed.${exportFormat === "png" ? "png" : "jpg"}`,
    };

    const res = await exportEditedImage(imgData, options);
    if (res.success) {
      setExportSuccessMessage(`Downloaded ${res.filename} (${imgData.width}x${imgData.height}px)`);
      setTimeout(() => setExportSuccessMessage(null), 4000);
    } else {
      setValidationError(res.error || "Failed to export image.");
    }
  };

  return (
    <div className="space-y-6">
      <TrustBadge />

      {/* Privacy Notice Banner */}
      <div className="editorial-panel p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-secondary/50">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-black" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider">
            100% Client-Side Privacy: All pixels processed in browser memory. No cloud upload.
          </span>
        </div>
        <span className="neon-badge px-2 py-0.5 text-[10px] uppercase font-bold">
          Non-AI Classical FMM & PDE
        </span>
      </div>

      {/* Upload & Workspace Area */}
      {!originalImage ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="border-2 border-dashed border-black p-8 sm:p-12 text-center bg-background hover:bg-secondary/30 transition-colors space-y-6"
        >
          <div className="w-16 h-16 bg-black text-[#FDFBF7] flex items-center justify-center mx-auto shadow-sm">
            <Upload className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="font-editorial text-2xl font-bold uppercase">Select or Drag Image to Edit</h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              Supports PNG, JPG, and WebP up to 25 MB. All processing runs in local browser memory.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <label className="btn-primary cursor-pointer">
              <Upload className="w-4 h-4 mr-1" />
              Choose Image File
              <input
                type="file"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          </div>

          {/* Quick Test Samples */}
          <div className="pt-4 border-t border-black/20 space-y-3">
            <span className="font-mono text-xs uppercase font-bold text-muted-foreground block">
              Or test instantly with representative samples:
            </span>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                onClick={() => loadSampleImage("gradient")}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                Gradient with Stamp
              </button>
              <button
                onClick={() => loadSampleImage("corner-stamp")}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                Corner Date Watermark
              </button>
              <button
                onClick={() => loadSampleImage("pattern")}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                Patterned Proof Mark
              </button>
            </div>
          </div>

          {validationError && (
            <div className="p-3 bg-destructive/10 border border-destructive text-destructive font-mono text-xs flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{validationError}</span>
            </div>
          )}
        </div>
      ) : (
        /* Active Image Workspace */
        <div className="space-y-4">
          {/* Top Control Bar: Tool Modes & Zoom */}
          <div className="editorial-panel p-3 flex flex-wrap items-center justify-between gap-3 bg-secondary/30">
            {/* Tool Selection Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => { setMode("brush"); setIsSelectingCloneSource(false); }}
                className={`px-3 py-1.5 font-mono text-xs font-bold uppercase border border-black flex items-center gap-1.5 transition-colors ${
                  mode === "brush" ? "bg-black text-[#FDFBF7]" : "bg-background hover:bg-secondary"
                }`}
              >
                <Paintbrush className="w-3.5 h-3.5" />
                Brush (Mask)
              </button>

              <button
                onClick={() => { setMode("eraser"); setIsSelectingCloneSource(false); }}
                className={`px-3 py-1.5 font-mono text-xs font-bold uppercase border border-black flex items-center gap-1.5 transition-colors ${
                  mode === "eraser" ? "bg-black text-[#FDFBF7]" : "bg-background hover:bg-secondary"
                }`}
              >
                <Eraser className="w-3.5 h-3.5" />
                Eraser
              </button>

              <button
                onClick={() => setMode("clone")}
                className={`px-3 py-1.5 font-mono text-xs font-bold uppercase border border-black flex items-center gap-1.5 transition-colors ${
                  mode === "clone" ? "bg-black text-[#FDFBF7]" : "bg-background hover:bg-secondary"
                }`}
              >
                <Stamp className="w-3.5 h-3.5" />
                Clone Stamp
              </button>

              <button
                onClick={() => { setMode("pan"); setIsSelectingCloneSource(false); }}
                className={`px-3 py-1.5 font-mono text-xs font-bold uppercase border border-black flex items-center gap-1.5 transition-colors ${
                  mode === "pan" ? "bg-black text-[#FDFBF7]" : "bg-background hover:bg-secondary"
                }`}
              >
                <Hand className="w-3.5 h-3.5" />
                Pan
              </button>
            </div>

            {/* History & Upload Controls */}
            <div className="flex items-center gap-1.5">
              <label className="btn-secondary py-1 px-2.5 text-xs cursor-pointer flex items-center gap-1" title="Upload a different image">
                <Upload className="w-3.5 h-3.5" />
                <span>New Image</span>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
              <button
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                title="Undo last action"
                className="btn-secondary py-1 px-2.5 text-xs"
              >
                <Undo2 className="w-3.5 h-3.5" />
                Undo
              </button>
              <button
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                title="Redo action"
                className="btn-secondary py-1 px-2.5 text-xs"
              >
                <Redo2 className="w-3.5 h-3.5" />
                Redo
              </button>
              <button
                onClick={handleReset}
                title="Reset to original upload"
                className="btn-secondary py-1 px-2.5 text-xs text-destructive hover:bg-destructive hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1.5 font-mono text-xs">
              <button
                onClick={() => setZoom((prev) => Math.max(0.2, Number((prev - 0.2).toFixed(2))))}
                className="p-1.5 border border-black bg-background hover:bg-secondary"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="w-12 text-center font-bold">{Math.round(zoom * 100)}%</span>
              <button
                onClick={() => setZoom((prev) => Math.min(4, Number((prev + 0.2).toFixed(2))))}
                className="p-1.5 border border-black bg-background hover:bg-secondary"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={fitToView}
                className="btn-secondary py-1 px-2 text-xs"
                title="Fit to view"
              >
                <Maximize2 className="w-3 h-3" />
                Fit
              </button>
            </div>
          </div>

          {/* Sub-Toolbar for Active Tool Parameters */}
          <div className="editorial-panel p-3 flex flex-wrap items-center justify-between gap-4 bg-background">
            {/* Brush / Eraser Parameters */}
            {(mode === "brush" || mode === "eraser") && (
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="font-bold uppercase text-muted-foreground">Brush Size:</span>
                  <input
                    type="range"
                    min="2"
                    max="100"
                    value={brushSize}
                    onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
                    className="w-28 accent-black cursor-pointer"
                  />
                  <span className="font-bold w-8">{brushSize}px</span>
                </div>

                {maskHasPixels && (
                  <button
                    onClick={handleClearMask}
                    className="btn-secondary py-1 px-2 text-xs text-destructive hover:bg-destructive hover:text-white"
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    Clear Mask
                  </button>
                )}
              </div>
            )}

            {/* Clone Stamp Parameters */}
            {mode === "clone" && (
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="font-bold uppercase text-muted-foreground">Brush Size:</span>
                  <input
                    type="range"
                    min="2"
                    max="80"
                    value={brushSize}
                    onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
                    className="w-24 accent-black cursor-pointer"
                  />
                  <span className="font-bold w-8">{brushSize}px</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-bold uppercase text-muted-foreground">Softness:</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={cloneSoftness}
                    onChange={(e) => setCloneSoftness(parseInt(e.target.value, 10))}
                    className="w-20 accent-black cursor-pointer"
                  />
                  <span className="font-bold w-8">{cloneSoftness}%</span>
                </div>

                <button
                  onClick={() => setIsSelectingCloneSource(true)}
                  className={`py-1 px-2.5 border border-black font-bold uppercase transition-colors ${
                    isSelectingCloneSource ? "bg-neon text-black" : "bg-background hover:bg-secondary"
                  }`}
                >
                  <Crosshair className="w-3.5 h-3.5 inline mr-1" />
                  {cloneSource ? "Change Source Point" : "Set Source Point"}
                </button>

                {cloneSource && (
                  <span className="text-[11px] text-muted-foreground">
                    Source: ({cloneSource.x}, {cloneSource.y})
                  </span>
                )}
              </div>
            )}

            {/* View Comparison Toggle */}
            <div className="flex items-center gap-2 ml-auto">
              <span className="font-mono text-xs font-bold uppercase text-muted-foreground">View:</span>
              <div className="flex border border-black text-xs font-mono">
                <button
                  onClick={() => setComparisonMode("edit")}
                  className={`px-2.5 py-1 font-bold ${
                    comparisonMode === "edit" ? "bg-black text-[#FDFBF7]" : "bg-background"
                  }`}
                >
                  Edit
                </button>
                <button
                  onClick={() => setComparisonMode("split")}
                  className={`px-2.5 py-1 font-bold border-l border-black ${
                    comparisonMode === "split" ? "bg-black text-[#FDFBF7]" : "bg-background"
                  }`}
                >
                  Split Slider
                </button>
                <button
                  onMouseDown={() => setComparisonMode("original")}
                  onMouseUp={() => setComparisonMode("edit")}
                  onMouseLeave={() => setComparisonMode("edit")}
                  className="px-2.5 py-1 font-bold border-l border-black bg-background hover:bg-secondary"
                  title="Hold to view original"
                >
                  <Eye className="w-3 h-3 inline mr-1" />
                  Hold Original
                </button>
              </div>
            </div>
          </div>

          {/* Canvas Viewport Container */}
          <div
            ref={containerRef}
            className="editorial-panel relative overflow-hidden bg-[#e5e5e5] h-[520px] flex items-center justify-center select-none"
            style={{ cursor: mode === "pan" ? "grab" : "crosshair" }}
          >
            {/* Inner Scaled Canvas Holder */}
            <div
              style={{
                transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoom})`,
                transformOrigin: "center center",
                transition: isPanning ? "none" : "transform 0.05s ease-out",
                width: imageDimensions?.width || 0,
                height: imageDimensions?.height || 0,
              }}
              className="relative shadow-md"
            >
              {/* Base Canvas */}
              <canvas
                ref={imageCanvasRef}
                width={imageDimensions?.width || 300}
                height={imageDimensions?.height || 150}
                style={{
                  width: `${imageDimensions?.width || 300}px`,
                  height: `${imageDimensions?.height || 150}px`,
                }}
                className="absolute top-0 left-0 block"
              />

              {/* Mask Canvas Overlay */}
              <canvas
                ref={maskCanvasRef}
                width={imageDimensions?.width || 300}
                height={imageDimensions?.height || 150}
                style={{
                  width: `${imageDimensions?.width || 300}px`,
                  height: `${imageDimensions?.height || 150}px`,
                }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                className={`absolute top-0 left-0 block ${
                  comparisonMode === "original" ? "hidden" : "block"
                }`}
              />

              {/* Split Comparison Divider & Original Overlay */}
              {comparisonMode === "split" && originalImage && (
                <div
                  className="absolute top-0 left-0 pointer-events-none overflow-hidden"
                  style={{
                    width: `${splitSliderPos}%`,
                    height: "100%",
                    borderRight: "2px solid #E6FF00",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={originalImage.src}
                    alt="Original comparison"
                    style={{
                      width: imageDimensions?.width,
                      height: imageDimensions?.height,
                      maxWidth: "none",
                    }}
                  />
                  <span className="absolute top-2 left-2 bg-black text-[#FDFBF7] font-mono text-[10px] font-bold px-1.5 py-0.5">
                    Original
                  </span>
                </div>
              )}

              {/* Clone Source Crosshair Indicator */}
              {mode === "clone" && cloneSource && (
                <div
                  className="absolute pointer-events-none transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
                  style={{
                    left: cloneSource.x,
                    top: cloneSource.y,
                    width: brushSize,
                    height: brushSize,
                    borderRadius: "50%",
                    border: "2px dashed #000000",
                    backgroundColor: "rgba(230, 255, 0, 0.35)",
                  }}
                >
                  <Crosshair className="w-3.5 h-3.5 text-black" />
                </div>
              )}
            </div>

            {/* Split Slider Handle (Interactive in Split Mode) */}
            {comparisonMode === "split" && (
              <div
                className="absolute top-0 bottom-0 z-30 cursor-ew-resize flex items-center justify-center"
                style={{ left: `${splitSliderPos}%` }}
                onMouseDown={() => setIsDraggingSplit(true)}
              >
                <div className="w-6 h-6 bg-black text-neon border border-black flex items-center justify-center font-bold text-xs shadow-md">
                  ↔
                </div>
              </div>
            )}

            {/* Inpainting Processing Progress Overlay */}
            {isProcessing && (
              <div className="absolute inset-0 bg-background/85 z-40 flex flex-col items-center justify-center p-6 space-y-4">
                <div className="w-12 h-12 border-4 border-black border-t-neon animate-spin" />
                <div className="text-center space-y-2">
                  <h4 className="font-editorial text-xl font-bold uppercase tracking-wide">
                    Reconstructing Pixels
                  </h4>
                  <p className="font-mono text-xs text-muted-foreground">{processingStatus}</p>
                </div>
                <div className="w-64 h-3 bg-secondary border border-black overflow-hidden">
                  <div
                    className="h-full bg-black transition-all duration-150"
                    style={{ width: `${processingProgress}%` }}
                  />
                </div>
                <button
                  onClick={handleCancelInpaint}
                  className="btn-secondary py-1 px-4 text-xs mt-2"
                >
                  Cancel Processing
                </button>
              </div>
            )}
          </div>

          {/* Split Mode Interactive Slider Bar */}
          {comparisonMode === "split" && (
            <div className="flex items-center gap-3 p-2 bg-secondary/50 border border-black font-mono text-xs">
              <span className="font-bold">Original</span>
              <input
                type="range"
                min="0"
                max="100"
                value={splitSliderPos}
                onChange={(e) => setSplitSliderPos(parseInt(e.target.value, 10))}
                className="w-full accent-black cursor-pointer"
              />
              <span className="font-bold">Edited</span>
            </div>
          )}

          {/* Inpainting Execution & Settings Panel */}
          <div className="editorial-panel p-4 space-y-4 bg-background">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-black/15 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-black" />
                  <h4 className="font-mono text-xs font-bold uppercase tracking-wider">
                    Classical Inpainting Engine (Method B)
                  </h4>
                </div>
                <p className="text-muted-foreground text-xs">
                  Reconstructs pixel patterns from surrounding boundaries without AI hallucination.
                </p>
              </div>

              {/* Algorithm & Radius Controls */}
              <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold uppercase text-muted-foreground">Algorithm:</span>
                  <select
                    value={algorithm}
                    onChange={(e) => setAlgorithm(e.target.value as InpaintAlgorithm)}
                    className="p-1.5 border border-black bg-background font-mono text-xs cursor-pointer"
                  >
                    <option value="telea">Telea (Fast Marching Method)</option>
                    <option value="navier-stokes">Navier-Stokes (PDE Diffusion)</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-bold uppercase text-muted-foreground">Radius:</span>
                  <input
                    type="range"
                    min="2"
                    max="18"
                    value={inpaintRadius}
                    onChange={(e) => setInpaintRadius(parseInt(e.target.value, 10))}
                    className="w-20 accent-black cursor-pointer"
                  />
                  <span className="font-bold w-6">{inpaintRadius}px</span>
                </div>

                <button
                  onClick={handleExecuteInpaint}
                  disabled={!maskHasPixels || isProcessing}
                  className="btn-primary py-2 px-4"
                >
                  <Sparkles className="w-4 h-4 mr-1 text-neon" />
                  Remove Watermark
                </button>
              </div>
            </div>

            {/* Quality & Capabilities Advisory */}
            <div className="text-[11px] font-mono text-muted-foreground leading-relaxed">
              <strong className="text-foreground uppercase">Expected Quality:</strong> Non-AI algorithms reconstruct values from immediate border pixels. Excellent for solid backgrounds, gradients, dates, and isolated corner stamps. For complex repeating textures, use the <strong>Clone Stamp</strong> tool to manually blend neighboring textures.
            </div>
          </div>

          {/* Export Controls Bar */}
          <div className="editorial-panel p-4 flex flex-wrap items-center justify-between gap-4 bg-secondary/30">
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold uppercase">Format:</span>
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as "png" | "jpeg")}
                  className="p-1.5 border border-black bg-background font-mono text-xs cursor-pointer"
                >
                  <option value="png">PNG (Preserves Transparency)</option>
                  <option value="jpeg">JPEG (Compressed)</option>
                </select>
              </div>

              {exportFormat === "jpeg" && (
                <div className="flex items-center gap-2">
                  <span className="font-bold uppercase">Quality:</span>
                  <input
                    type="range"
                    min="60"
                    max="100"
                    value={jpegQuality}
                    onChange={(e) => setJpegQuality(parseInt(e.target.value, 10))}
                    className="w-20 accent-black cursor-pointer"
                  />
                  <span className="font-bold">{jpegQuality}%</span>
                </div>
              )}

              {imageDimensions && (
                <span className="text-muted-foreground font-mono text-xs">
                  {imageDimensions.width} × {imageDimensions.height} px
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {exportSuccessMessage && (
                <span className="font-mono text-xs text-green-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  {exportSuccessMessage}
                </span>
              )}
              <button
                onClick={handleExport}
                className="btn-primary py-2 px-5"
              >
                <Download className="w-4 h-4 mr-1.5" />
                Export Clean Image
              </button>
            </div>
          </div>

          {validationError && (
            <div className="p-3 bg-destructive/10 border border-destructive text-destructive font-mono text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{validationError}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
