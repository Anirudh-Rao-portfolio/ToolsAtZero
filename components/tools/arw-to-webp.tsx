"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { PrivacyBadge } from "@/components/privacy-badge";
import { PrivacyAlertBanner } from "@/components/privacy-alert-banner";
import { zipSync } from "fflate";
import { Image as ImageIcon, Loader2, CheckCircle, AlertTriangle, FileImage, Download, RefreshCw, X, Pause, Play, Copy, FileText, CheckSquare, Square, Search } from "lucide-react";

interface FileItem {
  id: string;
  name: string;
  size: number;
  status: "queued" | "reading" | "extracting" | "encoding" | "done" | "error";
  progress: number;
  blob?: Blob;
  errorMsg?: string;
  statusText?: string;
  diagnostics?: any;
  retryCount?: number;
  startedAt?: number;
  selected?: boolean;
  file: File;
}

interface PoolWorker {
  id: number;
  worker: Worker;
  activeItemId: string | null;
  lastProgress: number;
  watchdogId: any;
}

function LazyThumbnail({ blob, onClick }: { blob: Blob; onClick?: () => void }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [blob]);

  if (!url) {
    return <div className="w-8 h-8 bg-secondary animate-pulse border border-black shrink-0" />;
  }

  return (
    <img
      src={url}
      alt="WebP Thumbnail"
      onClick={onClick}
      className="w-8 h-8 object-cover border border-black hover:scale-105 transition-transform duration-100 cursor-pointer shrink-0"
    />
  );
}

function LazyPreviewImage({ blob }: { blob: Blob }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [blob]);

  if (!url) {
    return <Loader2 className="w-8 h-8 animate-spin" />;
  }

  return (
    <img
      src={url}
      alt="WebP High Res Preview"
      className="max-h-[50vh] max-w-full object-contain border border-black"
    />
  );
}

export default function ArwToWebpTool() {
  const [fileItems, setFileItems] = useState<FileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [overallError, setOverallError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [expandedDiagnostics, setExpandedDiagnostics] = useState<Set<string>>(new Set());

  const [isSupported, setIsSupported] = useState(true);
  const [unsupportedReason, setUnsupportedReason] = useState("");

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

  const [isPaused, setIsPaused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "done" | "error" | "reading" | "queued" | "retrying">("all");
  const [previewItem, setPreviewItem] = useState<FileItem | null>(null);
  const [zipStatusText, setZipStatusText] = useState("");

  const isPausedRef = useRef(isPaused);
  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  const fileItemsRef = useRef<FileItem[]>([]);
  useEffect(() => {
    fileItemsRef.current = fileItems;
  }, [fileItems]);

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

  // Cleanup workers on unmount
  useEffect(() => {
    return () => {
      workerPoolRef.current.forEach((pw) => {
        pw.worker.terminate();
        if (pw.watchdogId) clearTimeout(pw.watchdogId);
      });
      workerPoolRef.current = [];
    };
  }, []);

  const handleWorkerFailure = useCallback((pw: PoolWorker, itemId: string, errMsg: string, isRecoverable: boolean, diagnostics?: any) => {
    if (pw.watchdogId) clearTimeout(pw.watchdogId);
    pw.watchdogId = null;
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
                diagnostics: diagnostics || {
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

    // Schedule next file in queue
    setTimeout(() => {
      processQueue();
    }, 50);
  }, []);

  const handleWorkerTimeout = useCallback((pw: PoolWorker, itemId: string) => {
    console.warn(`[Watchdog] Timeout on item ${itemId}`);
    pw.worker.terminate();
    
    const newWorker = new Worker("/workers/vision-worker.js", { type: "module" });
    pw.worker = newWorker;
    newWorker.onmessage = (e) => handleWorkerMessage(pw, e);
    newWorker.onerror = (err) => handleWorkerError(pw, err);

    handleWorkerFailure(pw, itemId, "Conversion timed out (30s inactivity limit).", true);
  }, [handleWorkerFailure]);

  const handleWorkerError = useCallback((pw: PoolWorker, err: ErrorEvent | Event) => {
    const errMsg = (err as ErrorEvent).message || "Worker crashed";
    console.error(`[Pool Worker ${pw.id} Error]:`, errMsg);
    
    const itemId = pw.activeItemId;
    
    pw.worker.terminate();
    const newWorker = new Worker("/workers/vision-worker.js", { type: "module" });
    pw.worker = newWorker;
    newWorker.onmessage = (e) => handleWorkerMessage(pw, e);
    newWorker.onerror = (e) => handleWorkerError(pw, e);

    if (itemId) {
      handleWorkerFailure(pw, itemId, errMsg, true);
    } else {
      setTimeout(() => {
        processQueue();
      }, 50);
    }
  }, [handleWorkerFailure]);

  const handleWorkerMessage = useCallback((pw: PoolWorker, e: MessageEvent) => {
    const { type, index, phase, buffer, message, diagnostics } = e.data;

    if (type === "PROGRESS") {
      pw.lastProgress = Date.now();
      setFileItems((prev) =>
        prev.map((item) => {
          if (item.id !== index) return item;
          let nextStatus = item.status;
          if (phase === "EXTRACTING" || phase === "DECODING") {
            nextStatus = "extracting";
          } else if (phase === "ENCODING") {
            nextStatus = "encoding";
          }
          return {
            ...item,
            status: nextStatus,
            statusText: message || undefined
          };
        })
      );
    } else if (type === "SUCCESS") {
      if (pw.watchdogId) clearTimeout(pw.watchdogId);
      pw.watchdogId = null;
      pw.activeItemId = null;

      const webpBlob = new Blob([buffer], { type: "image/webp" });

      setFileItems((prev) =>
        prev.map((item) =>
          item.id === index
            ? { ...item, status: "done", progress: 100, blob: webpBlob }
            : item
        )
      );

      // Schedule next file in queue
      setTimeout(() => {
        processQueue();
      }, 50);
    } else if (type === "ERROR") {
      const isRecoverable = !message.includes("No embedded JPEG") && 
                           !message.includes("Validation failed");
      handleWorkerFailure(pw, index, message || "Failed to convert", isRecoverable, diagnostics);
    }
  }, [handleWorkerFailure]);

  const spawnPoolWorker = useCallback((id: number): PoolWorker => {
    const worker = new Worker("/workers/vision-worker.js", { type: "module" });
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

        const startWatchdog = (workerInstance: PoolWorker, itemId: string) => {
          if (workerInstance.watchdogId) clearTimeout(workerInstance.watchdogId);
          
          const check = () => {
            if (workerInstance.activeItemId !== itemId) return;
            const diff = Date.now() - workerInstance.lastProgress;
            if (diff >= 30000) {
              handleWorkerTimeout(workerInstance, itemId);
            } else {
              workerInstance.watchdogId = setTimeout(check, 5000);
            }
          };
          workerInstance.watchdogId = setTimeout(check, 5000);
        };

        startWatchdog(pw, item.id);

        setFileItems((prev) =>
          prev.map((f) =>
            f.id === item.id
              ? {
                  ...f,
                  status: "reading",
                  startedAt: performance.now(),
                  statusText: "Reading File..."
                }
              : f
          )
        );

        const targetWorker = pw;
        item.file.arrayBuffer().then((arrayBuffer) => {
          if (targetWorker.activeItemId !== item.id) {
            return;
          }

          console.log(`[Performance] Reading File ${item.name}`);

          targetWorker.worker.postMessage(
            {
              type: "CONVERT_ARW_TO_WEBP",
              index: item.id,
              buffer: arrayBuffer
            },
            [arrayBuffer]
          );
        }).catch((err) => {
          handleWorkerFailure(targetWorker, item.id, `Failed to read file: ${err.message}`, false);
        });
      }
    }
  }, [spawnPoolWorker, handleWorkerTimeout, handleWorkerFailure]);



  const formatSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const addFiles = (files: FileList) => {
    setWarning(null);
    setOverallError(null);

    const validFiles = Array.from(files).filter(
      (file) => file.name.toLowerCase().endsWith(".arw")
    );

    if (validFiles.length === 0) {
      setOverallError("Please upload Sony RAW (.ARW) image files.");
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
      file,
    }));

    setFileItems((prev) => [...prev, ...newItems]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      addFiles(e.target.files);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files) {
      addFiles(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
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

  const triggerZipWorker = async (items: FileItem[]) => {
    setIsZipping(true);
    setZipStatusText("Preparing ZIP...");
    
    try {
      const filesToPackage = [];
      for (const item of items) {
        if (item.blob) {
          const buffer = await item.blob.arrayBuffer();
          const cleanName = item.name.replace(/\.[^/.]+$/, "") + ".webp";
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
          link.download = "toolsatzero-converted.zip";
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
    link.download = item.name.replace(/\.[^/.]+$/, "") + ".webp";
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

  return (
    <div className="space-y-6">
      <PrivacyBadge />
      <PrivacyAlertBanner />

      <div className="editorial-panel p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-black pb-4">
          <div>
            <h2 className="font-editorial text-2xl font-bold uppercase tracking-wide">
              ARW to WebP Workspace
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
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed border-black flex flex-col items-center justify-center py-14 px-4 transition-all duration-200 cursor-pointer ${
              isDragOver ? "bg-accent/15 scale-[0.99]" : "bg-background hover:bg-secondary/40"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".arw"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
            <ImageIcon className="w-12 h-12 mb-4 text-foreground" />
            <p className="font-mono text-sm font-bold uppercase tracking-wider text-center">
              Select or Drag & Drop Sony RAW (.ARW) images
            </p>
            <p className="font-mono text-[10px] text-muted-foreground mt-2 uppercase tracking-wide">
              Supports up to 100 images • Processed in chunks of 20
            </p>
          </div>
        )}

        {estimatedRam > 500 * 1024 * 1024 && (
          <div className="flex items-center gap-2 px-3 py-2 border border-yellow-500 bg-yellow-50/50 text-yellow-800 text-xs font-mono mb-4 uppercase font-bold">
            <AlertTriangle className="w-4 h-4 shrink-0 text-yellow-700" />
            <span>High memory load: Processing large raw files client-side (~{(estimatedRam / 1024 / 1024).toFixed(0)}MB RAM).</span>
          </div>
        )}

        {totalCount > 0 && (
          <div className="space-y-6">
            {/* Conversion Summary Overlay */}
            {completedFiles.length > 0 && !isProcessing && (
              <div className="border-2 border-black p-4 bg-green-50/40 space-y-4 font-mono text-[10px] uppercase tracking-wider shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex items-center justify-between border-b border-black pb-2">
                  <h3 className="font-editorial text-sm font-black text-green-800">Batch Summary Report</h3>
                  <span className="bg-green-600 text-white px-2 py-0.5 font-bold text-[9px]">Success Rate: {successRate}%</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2">
                  <div>Converted: <span className="font-bold text-green-700">{doneCount} files</span></div>
                  <div>Failed: <span className="font-bold text-destructive">{errorCount} files</span></div>
                  <div>Original Size: <span className="font-bold">{formatSize(totalOrigSize)}</span></div>
                  <div>Output Size: <span className="font-bold text-green-700">{formatSize(totalOutSize)}</span></div>
                  <div>Space Saved: <span className="font-bold text-green-700">{formatSize(totalSpaceSaved)} ({avgSpaceSavedPercent}%)</span></div>
                  <div>Max Reduction: <span className="font-bold text-green-700">{largestReduction.toFixed(0)}%</span></div>
                  <div>Min Reduction: <span className="font-bold text-green-700">{smallestReduction.toFixed(0)}%</span></div>
                  <div>Avg Time: <span className="font-bold">{avgTime > 0 ? `${(avgTime / 1000).toFixed(2)}s` : "N/A"}</span></div>
                </div>
              </div>
            )}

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

            {/* Master Progress Bar representing completed files / total files */}
            {(isProcessing || doneCount > 0 || errorCount > 0) && (
              <div className="space-y-2" aria-live="polite">
                <div className="flex justify-between items-center font-mono text-[11px] uppercase font-bold">
                  <span>Batch Progress ({doneCount} / {totalCount} Completed • {totalCount - doneCount - errorCount} Remaining)</span>
                  <span>{overallProgress}%</span>
                </div>
                <div 
                  className="w-full h-5 border border-black bg-background p-0.5 relative overflow-hidden"
                  role="progressbar"
                  aria-valuenow={overallProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Overall batch progress bar"
                >
                  <div
                    className="h-full bg-accent border-r border-black transition-all duration-300"
                    style={{ width: `${overallProgress}%` }}
                  />
                  {isProcessing && (
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse pointer-events-none" />
                  )}
                </div>
              </div>
            )}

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
                        <Download className="w-4 h-4" /> Download WebP ZIP ({doneCount} Files)
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col md:flex-row gap-3 items-stretch justify-between font-mono text-xs uppercase pt-2">
                <div className="flex flex-wrap gap-1">
                  {(["all", "queued", "reading", "done", "error", "retrying"] as const).map((filter) => {
                    let count = 0;
                    if (filter === "all") count = totalCount;
                    else if (filter === "queued") count = queuedCount;
                    else if (filter === "reading") count = processingCount;
                    else if (filter === "done") count = doneCount;
                    else if (filter === "error") count = errorCount;
                    else if (filter === "retrying") count = retryingCount;
                    
                    return (
                      <button
                        key={filter}
                        onClick={() => setStatusFilter(filter)}
                        className={`px-2 py-1 border text-[10px] font-bold ${
                          statusFilter === filter 
                            ? "bg-black border-black text-white" 
                            : "border-black/35 hover:bg-secondary/20"
                        }`}
                      >
                        {filter} ({count})
                      </button>
                    );
                  })}
                </div>

                <div className="relative min-w-[200px]">
                  <input
                    type="text"
                    placeholder="Search filename..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-7 pr-3 py-1.5 text-xs font-mono border border-black focus:outline-none focus:ring-1 focus:ring-black uppercase placeholder-black/30 animate-none"
                  />
                  <Search className="w-3.5 h-3.5 absolute left-2 top-2.5 text-muted-foreground" />
                </div>
              </div>
              
              <div className="max-h-72 overflow-y-auto border border-black divide-y divide-black bg-background">
                {fileItems
                  .filter((item) => {
                    const matchesQuery = item.name.toLowerCase().includes(searchQuery.toLowerCase());
                    if (statusFilter === "all") return matchesQuery;
                    if (statusFilter === "done") return matchesQuery && item.status === "done";
                    if (statusFilter === "error") return matchesQuery && item.status === "error";
                    if (statusFilter === "reading") return matchesQuery && ["reading", "extracting", "encoding"].includes(item.status);
                    if (statusFilter === "queued") return matchesQuery && item.status === "queued";
                    if (statusFilter === "retrying") return matchesQuery && item.retryCount && item.retryCount > 0 && item.status !== "done" && item.status !== "error";
                    return matchesQuery;
                  })
                  .map((item) => (
                    <div 
                      key={item.id} 
                      className="border-b border-black last:border-b-0"
                      tabIndex={0}
                      aria-label={`File ${item.name}, size ${formatSize(item.size)}, status ${item.statusText || item.status}`}
                    >
                      <div className="p-3 flex items-center justify-between gap-4 font-mono text-xs hover:bg-secondary/15 transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Checkbox Selector */}
                          <input
                            type="checkbox"
                            checked={!!item.selected}
                            onChange={(e) => {
                              setFileItems(prev => prev.map(f => f.id === item.id ? { ...f, selected: e.target.checked } : f));
                            }}
                            className="w-3.5 h-3.5 border-black accent-black rounded cursor-pointer shrink-0 focus:outline-none focus:ring-1 focus:ring-black"
                            aria-label={`Select ${item.name}`}
                          />
                          
                          {/* Thumbnail View */}
                          {item.status === "done" && item.blob ? (
                            <LazyThumbnail blob={item.blob} onClick={() => setPreviewItem(item)} />
                          ) : (
                            <FileImage className="w-4 h-4 text-muted-foreground shrink-0" />
                          )}
                          
                          <div className="min-w-0">
                            <p className="font-semibold truncate uppercase max-w-[150px] sm:max-w-xs">{item.name}</p>
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground uppercase">
                              <span>{formatSize(item.size)}</span>
                              {item.status === "done" && item.blob && (
                                <>
                                  <span>→</span>
                                  <span className="text-green-700 font-bold">{formatSize(item.blob.size)}</span>
                                  <span className="bg-green-100 text-green-800 px-1 font-bold">
                                    -{((1 - (item.blob.size / item.size)) * 100).toFixed(0)}%
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0" aria-live="polite">
                          {item.status === "queued" && (
                            <span className="px-2 py-0.5 border border-black/35 text-[9px] uppercase font-bold bg-secondary/50 text-muted-foreground">
                              Queued
                            </span>
                          )}
                          {item.status === "reading" && (
                            <span className="px-2 py-0.5 border border-blue-500 text-[9px] uppercase font-bold bg-blue-50/55 text-blue-800 animate-pulse flex items-center gap-1">
                              <Loader2 className="w-2.5 h-2.5 animate-spin" /> Reading File...
                            </span>
                          )}
                          {item.status === "extracting" && (
                            <span className="px-2 py-0.5 border border-yellow-500 text-[9px] uppercase font-bold bg-yellow-50/55 text-yellow-800 animate-pulse flex items-center gap-1">
                              <Loader2 className="w-2.5 h-2.5 animate-spin" /> {item.statusText || "Extracting RAW..."}
                            </span>
                          )}
                          {item.status === "encoding" && (
                            <span className="px-2 py-0.5 border border-black text-[9px] uppercase font-bold bg-accent/30 text-black animate-pulse flex items-center gap-1">
                              <Loader2 className="w-2.5 h-2.5 animate-spin" /> {item.statusText || "Encoding WebP..."}
                            </span>
                          )}
                          {item.status === "done" && (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setPreviewItem(item)}
                                className="text-[9px] border border-black/45 px-1.5 py-0.5 hover:bg-secondary/40 font-bold uppercase"
                              >
                                Preview
                              </button>
                              <button
                                onClick={() => downloadFile(item)}
                                className="text-[9px] border border-black px-1.5 py-0.5 bg-accent hover:bg-black hover:text-white font-bold uppercase flex items-center gap-1"
                              >
                                <Download className="w-2.5 h-2.5" /> Download
                              </button>
                            </div>
                          )}
                          {item.status === "error" && (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => copyDiagnostics(item)}
                                className="text-[9px] border border-black/45 px-1.5 py-0.5 hover:bg-secondary/40 font-bold uppercase flex items-center gap-1"
                                title="Copy diagnostic report to clipboard"
                              >
                                <Copy className="w-2.5 h-2.5" /> Copy Log
                              </button>
                              <div className="flex flex-col items-end">
                                <span className="px-2 py-0.5 border border-destructive text-[9px] uppercase font-bold bg-destructive/10 text-destructive">
                                  Failed
                                </span>
                                <button
                                  onClick={() => toggleDiagnostics(item.id)}
                                  className="text-[9px] underline hover:text-black uppercase font-bold text-destructive"
                                >
                                  {expandedDiagnostics.has(item.id) ? "Hide Details" : "View Details"}
                                </button>
                              </div>
                            </div>
                          )}

                          {!isProcessing && (
                            <button
                              onClick={() => removeFile(item.id)}
                              className="text-muted-foreground hover:text-black p-1 focus:outline-none"
                              aria-label="Remove file"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      {item.status === "error" && expandedDiagnostics.has(item.id) && (
                        <div className="px-3 pb-3 border-t border-dashed border-destructive/20 bg-destructive/5 text-[10px] space-y-2 font-mono text-left select-text uppercase tracking-tight">
                          <p className="font-bold text-destructive mt-2">Diagnostic Report:</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 mt-1 text-destructive/80">
                            <div>Make: {item.diagnostics?.make || "Unknown"}</div>
                            <div>Model: {item.diagnostics?.model || "Unknown"}</div>
                            <div>Orientation: {item.diagnostics?.orientation || 1}</div>
                            <div>Candidates Found: {item.diagnostics?.candidatesFoundCount || 0}</div>
                            <div>Error Type: {item.diagnostics?.errorCategory || "Worker Crash"}</div>
                            <div>Retries: {item.retryCount || 0} / 1</div>
                          </div>

                          {item.diagnostics?.candidates && item.diagnostics.candidates.length > 0 && (
                            <div className="mt-2 overflow-x-auto border border-destructive/30">
                              <table className="w-full text-[9px] text-left border-collapse">
                                <thead>
                                  <tr className="bg-destructive/10 border-b border-destructive/30">
                                    <th className="p-1 font-bold">#</th>
                                    <th className="p-1 font-bold">Range</th>
                                    <th className="p-1 font-bold">Size</th>
                                    <th className="p-1 font-bold">Resolution</th>
                                    <th className="p-1 font-bold">SOF</th>
                                    <th className="p-1 font-bold">EXIF</th>
                                    <th className="p-1 font-bold">Status</th>
                                    <th className="p-1 font-bold">Time</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-destructive/20">
                                  {item.diagnostics.candidates.map((cand: any) => (
                                    <tr key={cand.index} className="hover:bg-destructive/5">
                                      <td className="p-1">{cand.index}</td>
                                      <td className="p-1">{cand.startOffset}-{cand.endOffset}</td>
                                      <td className="p-1">{formatSize(cand.size)}</td>
                                      <td className="p-1">{cand.width > 0 ? `${cand.width}x${cand.height}` : "UNKNOWN"}</td>
                                      <td className="p-1">{cand.sofMarker}</td>
                                      <td className="p-1">{cand.hasExif}</td>
                                      <td className="p-1 font-bold">
                                        <span className={
                                          cand.decodeStatus === "Success" ? "text-green-700" :
                                          cand.decodeStatus === "Failed" ? "text-red-700" :
                                          "text-muted-foreground"
                                        }>
                                          {cand.decodeStatus}
                                        </span>
                                      </td>
                                      <td className="p-1">{cand.decodeTimeMs ? `${cand.decodeTimeMs.toFixed(0)}ms` : "-"}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}

                          {item.diagnostics?.candidates && item.diagnostics.candidates.some((cand: any) => cand.decodeError) && (
                            <div className="mt-2 space-y-1">
                              <p className="font-bold text-destructive">Decode Exceptions:</p>
                              {item.diagnostics.candidates.map((cand: any) => cand.decodeError && (
                                <div key={cand.index} className="text-destructive/80 pl-2">
                                  Candidate #{cand.index}: {cand.decodeError}
                                </div>
                              ))}
                            </div>
                          )}

                          <p className="text-destructive mt-2 font-bold">Error Exception: {item.errorMsg}</p>
                          {item.diagnostics?.processingTimeMs && (
                            <p className="text-muted-foreground mt-0.5 text-[9px]">Time Elapsed: {item.diagnostics.processingTimeMs.toFixed(0)}ms</p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>

            {/* Lightbox Preview Modal overlay */}
            {previewItem && (
              <div 
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 font-mono uppercase text-xs font-bold"
                onClick={() => setPreviewItem(null)}
              >
                <div 
                  className="bg-background border-2 border-black max-w-2xl w-full p-4 relative shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button 
                    onClick={() => setPreviewItem(null)}
                    className="absolute top-2 right-2 border border-black p-1 bg-secondary hover:bg-accent focus:outline-none"
                    aria-label="Close Preview"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <h3 className="font-editorial text-lg font-black">{previewItem.name}</h3>
                  
                  <div className="border border-black bg-secondary/10 flex items-center justify-center p-2 min-h-64 max-h-[60vh] overflow-hidden">
                    {previewItem.blob && (
                      <LazyPreviewImage blob={previewItem.blob} />
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-[10px] uppercase font-mono tracking-tight bg-secondary/35 p-2 border border-black">
                    <div>Original Size: {formatSize(previewItem.size)}</div>
                    <div>Output Size: {previewItem.blob ? formatSize(previewItem.blob.size) : "N/A"}</div>
                    <div>Compression: {previewItem.blob ? `${((1 - (previewItem.blob.size / previewItem.size)) * 100).toFixed(0)}% space saved` : "N/A"}</div>
                    <div>Dimensions: {previewItem.diagnostics?.candidates?.find((c: any) => c.decodeStatus === "Success") ? `${previewItem.diagnostics.candidates.find((c: any) => c.decodeStatus === "Success").width}x${previewItem.diagnostics.candidates.find((c: any) => c.decodeStatus === "Success").height}` : "Unknown"}</div>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}
