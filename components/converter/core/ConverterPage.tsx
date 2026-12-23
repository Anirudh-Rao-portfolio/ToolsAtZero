"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { AlertTriangle, Loader2, RefreshCw, Play, Pause, Download, FileText, FolderOpen, Camera, Image, Layers, ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import { PrivacyBadge } from "@/components/privacy-badge";
import { PrivacyAlertBanner } from "@/components/privacy-alert-banner";
import { FileItem, PoolWorker, ConverterConfig } from "../types";
import { DECODER_PLUGINS } from "../plugins/registry";
import UploadZone from "./UploadZone";
import Queue from "./Queue";
import SettingsPanel from "./SettingsPanel";
import Summary from "./Summary";
import ProgressBar from "./ProgressBar";
import PreviewModal from "./PreviewModal";

interface ConverterPageProps {
  config: ConverterConfig;
}

export default function ConverterPage({ config }: ConverterPageProps) {
  const [fileItems, setFileItems] = useState<FileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [overallError, setOverallError] = useState<string | null>(null);
  const [expandedDiagnostics, setExpandedDiagnostics] = useState<Set<string>>(new Set());
  const [explorerOpen, setExplorerOpen] = useState({
    raw: true,
    modern: false,
    traditional: false,
    vector: false
  });

  const [isSupported, setIsSupported] = useState(true);
  const [unsupportedReason, setUnsupportedReason] = useState("");

  const [isPaused, setIsPaused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "queued" | "reading" | "done" | "error" | "retrying">("all");
  const [previewItem, setPreviewItem] = useState<FileItem | null>(null);
  const [zipStatusText, setZipStatusText] = useState("");

  const [quality, setQuality] = useState(0.85);
  const [outputFormat, setOutputFormat] = useState(config.defaultOutput);
  const [stripMetadata, setStripMetadata] = useState(false);

  const isPausedRef = useRef(isPaused);
  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const fileItemsRef = useRef<FileItem[]>([]);
  useEffect(() => {
    fileItemsRef.current = fileItems;
  }, [fileItems]);

  const qualityRef = useRef(quality);
  useEffect(() => {
    qualityRef.current = quality;
  }, [quality]);

  const outputFormatRef = useRef(outputFormat);
  useEffect(() => {
    outputFormatRef.current = outputFormat;
  }, [outputFormat]);

  const stripMetadataRef = useRef(stripMetadata);
  useEffect(() => {
    stripMetadataRef.current = stripMetadata;
  }, [stripMetadata]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const hasWorker = typeof window.Worker !== "undefined";
      const hasCanvas = typeof window.OffscreenCanvas !== "undefined";
      const hasBitmap = typeof window.createImageBitmap !== "undefined";
      
      if (!hasWorker || !hasCanvas || !hasBitmap) {
        setIsSupported(false);
        const reasons = [];
        if (!hasWorker) reasons.push("Web Workers");
        if (!hasCanvas) reasons.push("Offscreen Canvas");
        if (!hasBitmap) reasons.push("createImageBitmap");
        setUnsupportedReason(reasons.join(", "));
      }
    }
  }, []);

  const toggleDiagnostics = (id: string) => {
    setExpandedDiagnostics((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const workerPoolRef = useRef<PoolWorker[]>([]);
  const isProcessingRef = useRef(isProcessing);

  useEffect(() => {
    isProcessingRef.current = isProcessing;
  }, [isProcessing]);

  // Clean up workers on unmount
  useEffect(() => {
    return () => {
      workerPoolRef.current.forEach((pw) => {
        if (pw.watchdogId) clearInterval(pw.watchdogId);
        pw.worker.terminate();
      });
      workerPoolRef.current = [];
    };
  }, []);

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const handleWorkerFailure = useCallback((pw: PoolWorker, itemId: string, errMsg: string, isRecoverable: boolean) => {
    console.error(`[Worker Failure] Worker ID ${pw.id} for item ${itemId}: ${errMsg}`);
    
    if (pw.watchdogId) {
      clearInterval(pw.watchdogId);
      pw.watchdogId = null;
    }
    pw.activeItemId = null;

    setFileItems((prev) => {
      const item = prev.find((f) => f.id === itemId);
      if (!item) return prev;

      const currentRetry = item.retryCount || 0;

      if (isRecoverable && currentRetry < 1) {
        console.log(`[Queue] Retrying file ${item.name} (attempt ${currentRetry + 1})`);
        return prev.map((f) =>
          f.id === itemId
            ? {
                ...f,
                status: "queued",
                retryCount: currentRetry + 1,
                statusText: "Retrying once..."
              }
            : f
        );
      } else {
        console.error(`[Queue] File ${item.name} failed: ${errMsg}`);
        return prev.map((f) =>
          f.id === itemId
            ? {
                ...f,
                status: "error",
                errorMsg: errMsg,
                diagnostics: {
                  make: "Unknown",
                  model: "Unknown",
                  orientation: 1,
                  errorMessage: errMsg,
                  processingTimeMs: f.startedAt ? performance.now() - f.startedAt : 0
                }
              }
            : f
        );
      }
    });

    setTimeout(() => {
      processQueue();
    }, 50);
  }, []);

  const handleWorkerTimeout = useCallback((pw: PoolWorker, itemId: string) => {
    console.warn(`[Watchdog] Worker ID ${pw.id} timed out for item ${itemId}`);
    
    // Terminate hung worker and spawn replacement
    pw.worker.terminate();
    
    const replacementWorker = new Worker("/workers/universal-worker.js");
    pw.worker = replacementWorker;
    pw.worker.onmessage = (e) => handleWorkerMessage(pw, e);
    pw.worker.onerror = (err) => handleWorkerError(pw, err);
    pw.lastProgress = Date.now();

    handleWorkerFailure(pw, itemId, "Timeout: Process hung and worker was restarted.", true);
  }, [handleWorkerFailure]);

  const handleWorkerMessage = useCallback((pw: PoolWorker, e: MessageEvent) => {
    const { type, index, buffer, diagnostics, phase, message } = e.data;
    pw.lastProgress = Date.now();

    if (type === "PROGRESS") {
      setFileItems((prev) =>
        prev.map((f) =>
          f.id === index
            ? {
                ...f,
                status: phase.toLowerCase(),
                progress: phase === "ENCODING" ? 60 : 30,
                statusText: message
              }
            : f
        )
      );
      return;
    }

    if (type === "SUCCESS") {
      if (pw.watchdogId) {
        clearInterval(pw.watchdogId);
        pw.watchdogId = null;
      }
      pw.activeItemId = null;

      const outputBlob = new Blob([buffer], {
        type: outputFormatRef.current === "webp" ? "image/webp" : outputFormatRef.current === "png" ? "image/png" : "image/jpeg"
      });

      setFileItems((prev) =>
        prev.map((f) =>
          f.id === index
            ? {
                ...f,
                status: "done",
                progress: 100,
                blob: outputBlob,
                diagnostics
              }
            : f
        )
      );

      setTimeout(() => {
        processQueue();
      }, 50);
      return;
    }

    if (type === "ERROR") {
      handleWorkerFailure(pw, index, message || "Worker error occurred during decoding.", true);
    }
  }, [handleWorkerFailure]);

  const handleWorkerError = useCallback((pw: PoolWorker, err: ErrorEvent) => {
    const itemId = pw.activeItemId;
    if (itemId) {
      handleWorkerFailure(pw, itemId, err.message || "Universal Web Worker thread crash.", true);
    }
  }, [handleWorkerFailure]);

  const spawnPoolWorker = useCallback((id: number): PoolWorker => {
    const worker = new Worker("/workers/universal-worker.js");
    const pw: PoolWorker = {
      id,
      worker,
      activeItemId: null,
      lastProgress: Date.now(),
      watchdogId: null
    };

    worker.onmessage = (e) => handleWorkerMessage(pw, e);
    worker.onerror = (err) => handleWorkerError(pw, err);

    workerPoolRef.current.push(pw);
    return pw;
  }, [handleWorkerMessage, handleWorkerError]);

  const processQueue = useCallback(() => {
    if (isPausedRef.current) return;

    const isMobileDevice = typeof window !== "undefined" && /Mobi|Android|iPhone/i.test(navigator.userAgent);
    const MAX_CONCURRENT = isMobileDevice ? 1 : 3;

    const activeWorkers = workerPoolRef.current.filter((pw) => pw.activeItemId !== null);
    let activeCount = activeWorkers.length;

    if (activeCount >= MAX_CONCURRENT) return;

    const queuedItems = fileItemsRef.current.filter((item) => item.status === "queued");
    if (queuedItems.length === 0) {
      if (activeCount === 0 && isProcessingRef.current) {
        setIsProcessing(false);
      }
      return;
    }

    if (!isProcessingRef.current) {
      setIsProcessing(true);
    }

    for (const item of queuedItems) {
      if (activeCount >= MAX_CONCURRENT) break;

      let pw = workerPoolRef.current.find((w) => w.activeItemId === null);
      if (!pw && workerPoolRef.current.length < MAX_CONCURRENT) {
        pw = spawnPoolWorker(workerPoolRef.current.length + 1);
      }

      if (pw) {
        pw.activeItemId = item.id;
        pw.lastProgress = Date.now();
        activeCount++;

        setFileItems((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  status: "reading",
                  progress: 10,
                  startedAt: performance.now(),
                  statusText: "Initializing..."
                }
              : f
          )
        );

        // Start inactivity watchdog timer (30s timeout)
        pw.watchdogId = setInterval(() => {
          if (Date.now() - pw!.lastProgress > 30000) {
            handleWorkerTimeout(pw!, item.id);
          }
        }, 10000);

        const targetWorker = pw;
        item.file.arrayBuffer().then((arrayBuffer) => {
          if (targetWorker.activeItemId !== item.id) return;

          targetWorker.worker.postMessage(
            {
              type: "CONVERT",
              index: item.id,
              pluginId: config.pluginId,
              buffer: arrayBuffer,
              outputFormat: outputFormatRef.current,
              options: {
                quality: qualityRef.current,
                stripMetadata: stripMetadataRef.current
              }
            },
            [arrayBuffer] // Transfer Ownership
          );
        }).catch((err) => {
          handleWorkerFailure(targetWorker, item.id, `Failed to read local file: ${err.message}`, false);
        });
      }
    }
  }, [spawnPoolWorker, handleWorkerTimeout, handleWorkerFailure, config.pluginId]);

  const addFiles = (files: FileList) => {
    setWarning(null);
    setOverallError(null);

    const inputPlugin = DECODER_PLUGINS[config.pluginId];
    const allowedExtensions = inputPlugin ? inputPlugin.inputExtensions : [];

    const validFiles = Array.from(files).filter((file) => {
      const name = file.name.toLowerCase();
      return allowedExtensions.some(ext => name.endsWith(ext));
    });

    if (validFiles.length === 0) {
      setOverallError(`Please upload valid ${allowedExtensions.map(ext => ext.toUpperCase()).join("/")} raw format images.`);
      return;
    }

    const totalCount = fileItems.length + validFiles.length;
    let filesToAdd = validFiles;

    if (totalCount > 100) {
      setWarning("Limit exceeded: Only the first 100 uploaded images will be queued for processing.");
      const allowedCount = 100 - fileItems.length;
      if (allowedCount <= 0) return;
      filesToAdd = validFiles.slice(0, allowedCount);
    }

    const newItems = filesToAdd.map((file, index) => ({
      id: `${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
      name: file.name,
      size: file.size,
      status: "queued" as const,
      progress: 0,
      retryCount: 0,
      selected: true,
      file
    }));

    setFileItems((prev) => [...prev, ...newItems]);
  };

  const triggerZipWorker = async (items: FileItem[]) => {
    setIsZipping(true);
    setZipStatusText("Preparing ZIP...");
    
    try {
      const filesToPackage = [];
      for (const item of items) {
        if (item.blob) {
          const buffer = await item.blob.arrayBuffer();
          const cleanName = item.name.replace(/\.[^/.]+$/, "") + `.${outputFormat}`;
          filesToPackage.push({ name: cleanName, buffer });
        }
      }
      
      const zipWorker = new Worker("/workers/zip-worker.js");
      
      zipWorker.onmessage = (e) => {
        const { type, message, buffer, error } = e.data;
        if (type === "PROGRESS") {
          setZipStatusText(message);
        } else if (type === "SUCCESS") {
          const zipBlob = new Blob([buffer], { type: "application/zip" });
          const url = URL.createObjectURL(zipBlob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `toolsatzero-converted-${Date.now()}.zip`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
          
          setIsZipping(false);
          setZipStatusText("");
          zipWorker.terminate();
        } else if (type === "ERROR") {
          setOverallError(`ZIP packaging failed: ${error}`);
          setIsZipping(false);
          setZipStatusText("");
          zipWorker.terminate();
        }
      };

      zipWorker.onerror = (err) => {
        setOverallError(`ZIP worker crashed: ${err.message}`);
        setIsZipping(false);
        setZipStatusText("");
        zipWorker.terminate();
      };
      
      const buffers = filesToPackage.map(f => f.buffer);
      zipWorker.postMessage({ files: filesToPackage }, buffers);
    } catch (err: any) {
      setOverallError(`Failed to prepare ZIP files: ${err.message}`);
      setIsZipping(false);
      setZipStatusText("");
    }
  };

  const downloadZip = () => {
    const doneItems = fileItems.filter((item) => item.status === "done" && item.blob);
    if (doneItems.length === 0) return;
    triggerZipWorker(doneItems);
  };

  const downloadSelected = () => {
    const selectedDone = fileItems.filter((item) => item.selected && item.status === "done" && item.blob);
    if (selectedDone.length === 0) return;
    triggerZipWorker(selectedDone);
  };

  const downloadFile = (item: FileItem) => {
    if (!item.blob) return;
    const url = URL.createObjectURL(item.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = item.name.replace(/\.[^/.]+$/, "") + `.${outputFormat}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const copyDiagnostics = (item: FileItem) => {
    const decodeCand = item.diagnostics?.candidates?.find((c: any) => c.decodeStatus === "Success");
    const resolution = decodeCand ? `${decodeCand.width}x${decodeCand.height}` : "Unknown";
    
    const info = `--- SONY ARW CONVERTER DIAGNOSTIC REPORT ---
Filename: ${item.name}
Camera Model: ${item.diagnostics?.make || "Unknown"} ${item.diagnostics?.model || "Unknown"}
Error Category: ${item.diagnostics?.errorCategory || "Worker Crash"}
Error Message: ${item.errorMsg || "Unknown error"}
Resolution: ${resolution}
Candidates Found: ${item.diagnostics?.candidatesFoundCount || 0}
Time Elapsed: ${item.diagnostics?.processingTimeMs?.toFixed(0) || 0}ms
Parser Version: 1.0.0 (Standards-compliant sequential APP1 header parser)`;
    
    navigator.clipboard.writeText(info).then(() => {
      alert("Diagnostic report copied to clipboard!");
    }).catch((err) => {
      console.error("Failed to copy clipboard:", err);
    });
  };

  const retryFailed = () => {
    setFileItems(prev => prev.map(f => f.status === "error" ? { ...f, status: "queued" as const, retryCount: 0, statusText: "Queued" } : f));
    setTimeout(() => { processQueue(); }, 50);
  };

  const removeFailed = () => {
    setFileItems(prev => prev.filter(f => f.status !== "error"));
  };

  const removeCompleted = () => {
    setFileItems(prev => prev.filter(f => f.status !== "done"));
  };

  const selectAll = (val: boolean) => {
    setFileItems(prev => prev.map(f => ({ ...f, selected: val })));
  };

  const removeFile = (id: string) => {
    if (isProcessing) return;
    setFileItems((prev) => prev.filter((item) => item.id !== id));
    setWarning(null);
  };

  const clearQueue = () => {
    if (isProcessing) return;
    setFileItems([]);
    setWarning(null);
    setOverallError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const processBatch = () => {
    if (fileItems.length === 0 || isProcessing) return;
    setOverallError(null);
    processQueue();
  };

  const exportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Filename,Status,Original Size,Output Size,Compression %,Processing Time,Retry Count,Camera Make,Camera Model,Output Resolution,Error Type\n";
    
    fileItems.forEach(item => {
      const name = item.name;
      const status = item.status;
      const origSize = item.size;
      const outSize = item.blob ? item.blob.size : 0;
      const compPercent = item.blob ? ((1 - (item.blob.size / item.size)) * 100).toFixed(1) : 0;
      const time = item.diagnostics?.processingTimeMs?.toFixed(0) || 0;
      const retries = item.retryCount || 0;
      const make = item.diagnostics?.make || "Unknown";
      const model = item.diagnostics?.model || "Unknown";
      
      const decodeCand = item.diagnostics?.candidates?.find((c: any) => c.decodeStatus === "Success");
      const resolution = decodeCand ? `${decodeCand.width}x${decodeCand.height}` : "Unknown";
      
      const errorType = item.status === "error" ? (item.diagnostics?.errorCategory || "Worker Crash") : "";
      
      csvContent += `"${name}","${status}",${origSize},${outSize},${compPercent},${time},${retries},"${make}","${model}","${resolution}","${errorType}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `toolsatzero-report-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportJSON = () => {
    const data = fileItems.map(item => {
      const decodeCand = item.diagnostics?.candidates?.find((c: any) => c.decodeStatus === "Success");
      return {
        filename: item.name,
        status: item.status,
        originalSize: item.size,
        outputSize: item.blob ? item.blob.size : 0,
        compressionPercent: item.blob ? parseFloat(((1 - (item.blob.size / item.size)) * 100).toFixed(1)) : 0,
        processingTimeMs: item.diagnostics?.processingTimeMs || 0,
        retryCount: item.retryCount || 0,
        cameraMake: item.diagnostics?.make || "Unknown",
        cameraModel: item.diagnostics?.model || "Unknown",
        outputResolution: decodeCand ? `${decodeCand.width}x${decodeCand.height}` : "Unknown",
        errorType: item.status === "error" ? (item.diagnostics?.errorCategory || "Worker Crash") : null
      };
    });

    const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", jsonStr);
    link.setAttribute("download", `toolsatzero-report-${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const doneCount = fileItems.filter((item) => item.status === "done").length;
  const processingCount = fileItems.filter((item) => ["reading", "extracting", "encoding"].includes(item.status)).length;
  const errorCount = fileItems.filter((item) => item.status === "error").length;
  const queuedCount = fileItems.filter((item) => item.status === "queued").length;
  const retryingCount = fileItems.filter((item) => item.retryCount && item.retryCount > 0 && item.status !== "done" && item.status !== "error").length;
  const totalCount = fileItems.length;

  const isMobile = typeof window !== "undefined" && /Mobi|Android|iPhone/i.test(navigator.userAgent);
  const estimatedRam = fileItems.filter((item) => ["reading", "extracting", "encoding"].includes(item.status)).reduce((sum, item) => sum + item.size, 0) * 2;
  
  const doneItemsWithTiming = fileItems.filter((item) => item.status === "done" && item.diagnostics?.processingTimeMs);
  const avgTime = doneItemsWithTiming.length > 0
    ? doneItemsWithTiming.reduce((sum, item) => sum + item.diagnostics.processingTimeMs, 0) / doneItemsWithTiming.length
    : 0;

  const failedCount = fileItems.filter((item) => item.status === "error").length;
  const totalProcessed = doneCount + failedCount;
  const successRate = totalProcessed > 0 ? Math.round((doneCount / totalProcessed) * 100) : 100;

  const timings = doneItemsWithTiming.map((item) => item.diagnostics.processingTimeMs);
  const fastestTime = timings.length > 0 ? Math.min(...timings) : 0;
  const slowestTime = timings.length > 0 ? Math.max(...timings) : 0;
  const throughput = avgTime > 0 ? (1 / (avgTime / 1000)).toFixed(2) : "0.00";

  const completedFiles = fileItems.filter(f => f.status === "done" && f.blob);
  const totalOrigSize = completedFiles.reduce((sum, f) => sum + f.size, 0);
  const totalOutSize = completedFiles.reduce((sum, f) => sum + f.blob!.size, 0);
  const totalSpaceSaved = totalOrigSize > totalOutSize ? totalOrigSize - totalOutSize : 0;
  const avgSpaceSavedPercent = totalOrigSize > 0 ? Math.round((totalSpaceSaved / totalOrigSize) * 100) : 0;

  const reductions = completedFiles.map(f => ((1 - (f.blob!.size / f.size)) * 100));
  const largestReduction = reductions.length > 0 ? Math.max(...reductions) : 0;
  const smallestReduction = reductions.length > 0 ? Math.min(...reductions) : 0;

  const overallProgress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  if (!isSupported) {
    return (
      <div className="editorial-panel p-8 text-center space-y-4 border border-black bg-destructive/10 max-w-xl mx-auto mt-12 font-mono uppercase text-xs font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <AlertTriangle className="w-12 h-12 text-destructive mx-auto" />
        <h2 className="text-lg font-editorial font-black">Browser Unsupported</h2>
        <p>Your browser is missing API requirements: {unsupportedReason}.</p>
        <p className="text-[10px] text-muted-foreground leading-relaxed mt-2 normal-case font-sans">
          Please upgrade to a modern version of Chrome, Firefox, Edge, or Safari to run this client-side image processing sandbox.
        </p>
      </div>
    );
  }

  const inputPluginMeta = DECODER_PLUGINS[config.pluginId];
  const inputExtensions = inputPluginMeta ? inputPluginMeta.inputExtensions : [`.${config.pluginId.split("-")[0]}`];

  return (
    <div className="space-y-6">
      <PrivacyBadge />
      <PrivacyAlertBanner />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Explorer Sidebar */}
        <div className="lg:col-span-1 border border-black p-4 bg-secondary/5 font-mono space-y-4">
          <h3 className="font-editorial text-xs font-black uppercase tracking-wider border-b border-black pb-2 flex items-center gap-1.5 text-foreground">
            <FolderOpen className="w-3.5 h-3.5" /> Converter Explorer
          </h3>
          
          <div className="space-y-3">
            {/* RAW Section */}
            <div className="space-y-1">
              <button
                onClick={() => setExplorerOpen(prev => ({ ...prev, raw: !prev.raw }))}
                className="w-full flex items-center justify-between font-bold text-[9px] text-muted-foreground border-b border-black/10 py-1"
              >
                <span>RAW Camera Formats</span>
                {explorerOpen.raw ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              {explorerOpen.raw && (
                <div className="pl-2 pt-1 space-y-1">
                  {Object.values(DECODER_PLUGINS)
                    .filter(p => p.category === "raw")
                    .map(p => {
                      const isActive = p.id === config.pluginId;
                      const ext = p.inputExtensions[0]?.replace(".", "") || "raw";
                      const linkHref = `/tools/${ext}-to-webp`;
                      return p.status === "active" ? (
                        <Link
                          key={p.id}
                          href={linkHref}
                          className={`block py-0.5 hover:underline truncate text-[10px] ${isActive ? "text-foreground font-bold border-l-2 border-black pl-1.5" : "text-muted-foreground"}`}
                        >
                          {p.name.replace(" RAW", "")}
                        </Link>
                      ) : (
                        <div key={p.id} className="text-muted-foreground/45 flex items-center justify-between text-[9px] py-0.5">
                          <span>{p.name.replace(" RAW", "")}</span>
                          <span className="text-[7px] border border-black/10 px-1 font-bold">Soon</span>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Modern Section */}
            <div className="space-y-1">
              <button
                onClick={() => setExplorerOpen(prev => ({ ...prev, modern: !prev.modern }))}
                className="w-full flex items-center justify-between font-bold text-[9px] text-muted-foreground border-b border-black/10 py-1"
              >
                <span>Modern Formats</span>
                {explorerOpen.modern ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              {explorerOpen.modern && (
                <div className="pl-2 pt-1 space-y-1">
                  {Object.values(DECODER_PLUGINS)
                    .filter(p => p.category === "modern")
                    .map(p => (
                      <div key={p.id} className="text-muted-foreground/45 flex items-center justify-between text-[9px] py-0.5">
                        <span>{p.name}</span>
                        <span className="text-[7px] border border-black/10 px-1 font-bold">Soon</span>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Traditional Section */}
            <div className="space-y-1">
              <button
                onClick={() => setExplorerOpen(prev => ({ ...prev, traditional: !prev.traditional }))}
                className="w-full flex items-center justify-between font-bold text-[9px] text-muted-foreground border-b border-black/10 py-1"
              >
                <span>Traditional Formats</span>
                {explorerOpen.traditional ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              {explorerOpen.traditional && (
                <div className="pl-2 pt-1 space-y-1">
                  {Object.values(DECODER_PLUGINS)
                    .filter(p => p.category === "traditional")
                    .map(p => (
                      <div key={p.id} className="text-muted-foreground/45 flex items-center justify-between text-[9px] py-0.5">
                        <span>{p.name}</span>
                        <span className="text-[7px] border border-black/10 px-1 font-bold">Soon</span>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Vector Section */}
            <div className="space-y-1">
              <button
                onClick={() => setExplorerOpen(prev => ({ ...prev, vector: !prev.vector }))}
                className="w-full flex items-center justify-between font-bold text-[9px] text-muted-foreground border-b border-black/10 py-1"
              >
                <span>Vector Formats</span>
                {explorerOpen.vector ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              {explorerOpen.vector && (
                <div className="pl-2 pt-1 space-y-1">
                  {Object.values(DECODER_PLUGINS)
                    .filter(p => p.category === "vector")
                    .map(p => (
                      <div key={p.id} className="text-muted-foreground/45 flex items-center justify-between text-[9px] py-0.5">
                        <span>{p.name}</span>
                        <span className="text-[7px] border border-black/10 px-1 font-bold">Soon</span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Workspace Panel */}
        <div className="lg:col-span-3">
          <div className="editorial-panel p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-black pb-4">
          <div>
            <h2 className="font-editorial text-2xl font-bold uppercase tracking-wide">
              {config.title} Workspace
            </h2>
            <p className="text-xs text-muted-foreground font-mono mt-1 uppercase">
              Batch processing queue • Client-side sandbox
            </p>
          </div>
          {totalCount > 0 && !isProcessing && (
            <button onClick={clearQueue} className="btn-secondary text-[11px] py-1.5 px-3">
              Clear Queue
            </button>
          )}
        </div>

        {warning && (
          <div className="p-4 border border-black bg-accent text-black font-mono text-xs uppercase tracking-wide flex items-start gap-3 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
            <AlertTriangle className="w-5 h-5 shrink-0 text-black" />
            <div>
              <p className="font-bold mb-1">Queue Limit Warning:</p>
              <p className="leading-relaxed">{warning}</p>
            </div>
          </div>
        )}

        {overallError && (
          <div className="p-4 border border-black bg-destructive/10 text-destructive font-mono text-xs uppercase tracking-wide flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0 text-destructive" />
            <div>
              <p className="font-bold mb-1">Error Alert:</p>
              <p className="leading-relaxed">{overallError}</p>
            </div>
          </div>
        )}

        {totalCount === 0 && (
          <UploadZone
            onFilesAdded={addFiles}
            inputExtensions={inputExtensions}
          />
        )}

        {estimatedRam > 500 * 1024 * 1024 && (
          <div className="flex items-center gap-2 px-3 py-2 border border-yellow-500 bg-yellow-50/50 text-yellow-800 text-xs font-mono mb-4 uppercase font-bold">
            <AlertTriangle className="w-4 h-4 shrink-0 text-yellow-700" />
            <span>High memory load: Processing large raw files client-side (~{(estimatedRam / 1024 / 1024).toFixed(0)}MB RAM).</span>
          </div>
        )}

        {totalCount > 0 && (
          <div className="space-y-6">
            <Summary
              fileItems={fileItems}
              doneCount={doneCount}
              errorCount={errorCount}
              successRate={successRate}
              avgTime={avgTime}
              throughput={throughput}
              formatSize={formatSize}
            />

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 border border-black p-4 bg-secondary/30">
              <div className="font-mono text-center md:border-r border-black/20 pb-2 md:pb-0">
                <span className="text-[10px] text-muted-foreground uppercase block font-bold">Total</span>
                <span className="text-xl font-bold font-editorial">{totalCount}</span>
              </div>
              <div className="font-mono text-center md:border-r border-black/20 pb-2 md:pb-0">
                <span className="text-[10px] text-muted-foreground uppercase block font-bold">Queued</span>
                <span className="text-xl font-bold font-editorial">{queuedCount}</span>
              </div>
              <div className="font-mono text-center md:border-r border-black/20 pb-2 md:pb-0">
                <span className="text-[10px] text-muted-foreground uppercase block font-bold">Running</span>
                <span className="text-xl font-bold font-editorial text-yellow-600">
                  {processingCount > 0 ? (
                    <span className="flex items-center justify-center gap-1">
                      <Loader2 className="w-4 h-4 animate-spin inline" /> {processingCount}
                    </span>
                  ) : (
                    processingCount
                  )}
                </span>
              </div>
              <div className="font-mono text-center md:border-r border-black/20 pb-2 md:pb-0">
                <span className="text-[10px] text-muted-foreground uppercase block font-bold">Converted</span>
                <span className="text-xl font-bold font-editorial text-green-700">{doneCount}</span>
              </div>
              <div className="font-mono text-center md:border-r border-black/20">
                <span className="text-[10px] text-muted-foreground uppercase block font-bold">Retrying</span>
                <span className="text-xl font-bold font-editorial text-blue-600">{retryingCount}</span>
              </div>
              <div className="font-mono text-center">
                <span className="text-[10px] text-muted-foreground uppercase block font-bold font-destructive">Errors</span>
                <span className={`text-xl font-bold font-editorial ${errorCount > 0 ? "text-destructive" : ""}`}>
                  {errorCount}
                </span>
              </div>
            </div>

            {/* Development Monitor */}
            {process.env.NODE_ENV === "development" && (
              <div className="border border-dashed border-black/35 p-3 bg-secondary/5 font-mono text-[10px] space-y-2 uppercase">
                <p className="font-bold text-muted-foreground mb-1">Development Pool Monitor:</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2">
                  <div>Active Threads: {workerPoolRef.current.filter(w => w.activeItemId !== null).length} / {isMobile ? 1 : 3}</div>
                  <div>Avg Time: {avgTime > 0 ? `${(avgTime / 1000).toFixed(2)}s` : "N/A"}</div>
                  <div>Est RAM: {(estimatedRam / 1024 / 1024).toFixed(1)} MB</div>
                  <div>Queue Depth: {queuedCount} items</div>
                  <div>Success Rate: {successRate}%</div>
                  <div>Fastest: {fastestTime > 0 ? `${(fastestTime / 1000).toFixed(2)}s` : "N/A"}</div>
                  <div>Slowest: {slowestTime > 0 ? `${(slowestTime / 1000).toFixed(2)}s` : "N/A"}</div>
                  <div>Throughput: {throughput} files/s</div>
                </div>
              </div>
            )}

            <SettingsPanel
              config={config}
              outputFormat={outputFormat}
              setOutputFormat={setOutputFormat}
              quality={quality}
              setQuality={setQuality}
              stripMetadata={stripMetadata}
              setStripMetadata={setStripMetadata}
            />

            <ProgressBar
              overallProgress={overallProgress}
              doneCount={doneCount}
              totalCount={totalCount}
              errorCount={errorCount}
              isProcessing={isProcessing}
            />

            {/* Batch Controls & Report Exports Panel */}
            <div className="border border-black p-3 bg-secondary/5 font-mono text-[10px] space-y-2 uppercase">
              <div className="flex flex-wrap gap-2 items-center justify-between">
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => selectAll(true)} className="btn-secondary text-[9px] py-1 px-2">Select All</button>
                  <button onClick={() => selectAll(false)} className="btn-secondary text-[9px] py-1 px-2">Deselect All</button>
                  {errorCount > 0 && <button onClick={retryFailed} className="btn-secondary text-[9px] py-1 px-2 border-yellow-600 text-yellow-700 bg-yellow-50/10">Retry Failed</button>}
                  {errorCount > 0 && <button onClick={removeFailed} className="btn-secondary text-[9px] py-1 px-2 border-destructive text-destructive bg-destructive/5">Remove Failed</button>}
                  {doneCount > 0 && <button onClick={removeCompleted} className="btn-secondary text-[9px] py-1 px-2">Remove Completed</button>}
                </div>
                
                <div className="flex gap-1.5">
                  <button onClick={exportCSV} className="btn-secondary text-[9px] py-1 px-2 flex items-center gap-1"><FileText className="w-3 h-3" /> Export CSV</button>
                  <button onClick={exportJSON} className="btn-secondary text-[9px] py-1 px-2 flex items-center gap-1"><FileText className="w-3 h-3" /> Export JSON</button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-between border-t border-black pt-4">
              <div className="flex gap-2">
                {isProcessing ? (
                  <button onClick={() => {
                    setIsPaused(!isPaused);
                    if (isPaused) {
                      setTimeout(() => { processQueue(); }, 50);
                    }
                  }} className="btn-primary flex items-center gap-2 border-yellow-600 bg-yellow-50 text-yellow-700 hover:bg-yellow-100">
                    {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    {isPaused ? "Resume Queue" : "Pause Queue"}
                  </button>
                ) : (
                  <>
                    {queuedCount > 0 && (
                      <button onClick={processBatch} className="btn-primary">
                        <RefreshCw className="w-4 h-4" /> Start Conversion
                      </button>
                    )}
                    {queuedCount === 0 && (
                      <button disabled className="btn-primary">
                        <RefreshCw className="w-4 h-4" /> Start Conversion
                      </button>
                    )}
                  </>
                )}
              </div>

              <div className="flex gap-2">
                {fileItems.some(f => f.selected && f.status === "done") && (
                  <button onClick={downloadSelected} disabled={isZipping} className="btn-secondary text-[11px] py-1.5 px-3">
                    Download Selected
                  </button>
                )}
                {doneCount > 0 && !isProcessing && (
                  <button onClick={downloadZip} disabled={isZipping} className="btn-primary bg-green-600 hover:bg-accent hover:text-black border-black">
                    {isZipping ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> {zipStatusText || "Compiling..."}
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" /> Download ZIP ({doneCount} Files)
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            <Queue
              fileItems={fileItems}
              expandedDiagnostics={expandedDiagnostics}
              onToggleDiagnostics={toggleDiagnostics}
              onRemove={removeFile}
              onSelectChange={(id, selected) => {
                setFileItems(prev => prev.map(f => f.id === id ? { ...f, selected } : f));
              }}
              onPreview={(item) => setPreviewItem(item)}
              onDownload={downloadFile}
              onCopyDiagnostics={copyDiagnostics}
              formatSize={formatSize}
              isProcessing={isProcessing}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              totalCount={totalCount}
              queuedCount={queuedCount}
              processingCount={processingCount}
              doneCount={doneCount}
              retryingCount={retryingCount}
              errorCount={errorCount}
            />
          </div>
        )}
          </div>
        </div>
      </div>

      {previewItem && (
        <PreviewModal
          item={previewItem}
          onClose={() => setPreviewItem(null)}
          formatSize={formatSize}
        />
      )}
    </div>
  );
}
