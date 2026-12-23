"use client";

import { useEffect, useState, useCallback } from "react";
import type { LoadedImage } from "@/lib/document-tools/types";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import { formatBytes } from "@/lib/document-tools/image/image-dimensions";
import { canvasToEncodedBlob } from "@/lib/document-tools/image/image-transform";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { UploadZone } from "@/components/document-tools/UploadZone";
import { BackgroundSelector } from "@/components/document-tools/BackgroundSelector";
import { Download, Sparkles, AlertTriangle } from "lucide-react";

export default function RemoveBackgroundTool() {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [maskCanvas, setMaskCanvas] = useState<HTMLCanvasElement | null>(null);
  const [backgroundColor, setBackgroundColor] = useState<string>("transparent");
  const [edgeThreshold, setEdgeThreshold] = useState<number>(128);
  const [compareMode, setCompareMode] = useState<"after" | "before">("after");

  const [statusMsg, setStatusMsg] = useState<string>("");
  const [processing, setProcessing] = useState<boolean>(false);
  const [usedFallback, setUsedFallback] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);

  useEffect(() => {
    return () => releaseLoadedImage(image);
  }, [image]);

  useEffect(() => {
    return () => {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [outputUrl]);

  const runLocalColorFallback = (img: LoadedImage): HTMLCanvasElement => {
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) return c;
    ctx.drawImage(img.bitmap, 0, 0);
    const data = ctx.getImageData(0, 0, c.width, c.height);
    const px = data.data;

    // Sample corner pixel as backdrop color estimate
    const bgR = px[0];
    const bgG = px[1];
    const bgB = px[2];

    for (let i = 0; i < px.length; i += 4) {
      const dist = Math.hypot(px[i] - bgR, px[i + 1] - bgG, px[i + 2] - bgB);
      const alpha = dist < 35 ? 0 : dist < 70 ? Math.round(((dist - 35) / 35) * 255) : 255;
      px[i] = px[i + 1] = px[i + 2] = alpha;
      px[i + 3] = 255;
    }
    ctx.putImageData(data, 0, 0);
    return c;
  };

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setUsedFallback(false);
    setMaskCanvas(null);

    try {
      const loaded = await loadImageFile(files[0], ["image/jpeg", "image/png", "image/webp"]);
      releaseLoadedImage(image);
      setImage(loaded);
      await runSegmentation(loaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load image.");
    }
  };

  const runSegmentation = async (loaded: LoadedImage) => {
    setProcessing(true);
    setStatusMsg("Loading browser segmentation model (downloaded once & cached)...");

    try {
      const { AutoModel, AutoProcessor, RawImage, env } = await import(
        "@huggingface/transformers"
      );
      env.allowLocalModels = false;

      const modelId = "briaai/RMBG-1.4";
      const model = await AutoModel.from_pretrained(modelId, {
        device: typeof navigator !== "undefined" && "gpu" in navigator ? "webgpu" : "wasm",
      });
      const processor = await AutoProcessor.from_pretrained(modelId);

      setStatusMsg("Running subject segmentation locally...");
      const rawImg = await RawImage.fromURL(loaded.previewUrl);
      const { pixel_values } = await processor(rawImg);
      const { output } = await model({ input: pixel_values });

      const maskTensor = output[0].mul(255).to("uint8");
      const maskImg = await RawImage.fromTensor(maskTensor);
      const resizedMask = await maskImg.resize(loaded.width, loaded.height);

      const mc = document.createElement("canvas");
      mc.width = loaded.width;
      mc.height = loaded.height;
      const mctx = mc.getContext("2d");
      if (mctx) {
        const rgba = new Uint8ClampedArray(loaded.width * loaded.height * 4);
        const mData = resizedMask.data;
        for (let i = 0; i < loaded.width * loaded.height; i++) {
          const v = mData[i];
          rgba[i * 4] = v;
          rgba[i * 4 + 1] = v;
          rgba[i * 4 + 2] = v;
          rgba[i * 4 + 3] = 255;
        }
        mctx.putImageData(new ImageData(rgba, loaded.width, loaded.height), 0, 0);
      }

      setMaskCanvas(mc);
      setStatusMsg("Segmentation complete.");
    } catch {
      // Fallback to local corner-backdrop matte if model cannot download / WebGPU unavailable
      setUsedFallback(true);
      setMaskCanvas(runLocalColorFallback(loaded));
      setStatusMsg("Model unavailable offline — applied local backdrop matte fallback.");
    } finally {
      setProcessing(false);
    }
  };

  const compositeOutput = useCallback(async () => {
    if (!image || !maskCanvas) return;

    const out = document.createElement("canvas");
    out.width = image.width;
    out.height = image.height;
    const ctx = out.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    // Draw foreground with mask alpha
    const fg = document.createElement("canvas");
    fg.width = image.width;
    fg.height = image.height;
    const fgCtx = fg.getContext("2d", { willReadFrequently: true });
    const mCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
    if (!fgCtx || !mCtx) return;

    fgCtx.drawImage(image.bitmap, 0, 0);
    const fgData = fgCtx.getImageData(0, 0, fg.width, fg.height);
    const mData = mCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height).data;
    const shift = edgeThreshold - 128;

    for (let i = 0; i < fgData.data.length; i += 4) {
      const m = mData[i];
      const adjusted = Math.max(0, Math.min(255, m - shift));
      fgData.data[i + 3] = adjusted;
    }
    fgCtx.putImageData(fgData, 0, 0);

    if (backgroundColor !== "transparent") {
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, out.width, out.height);
    }
    ctx.drawImage(fg, 0, 0);

    const mime = backgroundColor === "transparent" ? "image/png" : "image/jpeg";
    const blob = await canvasToEncodedBlob(out, mime, 0.94);
    const url = URL.createObjectURL(blob);
    setOutputUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setOutputBlob(blob);
  }, [image, maskCanvas, backgroundColor, edgeThreshold]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void compositeOutput();
    }, 50);
    return () => clearTimeout(timer);
  }, [compositeOutput]);

  const ext = backgroundColor === "transparent" ? "png" : "jpg";
  const outName = image
    ? `${image.name.replace(/\.[^.]+$/, "")}-nobg.${ext}`
    : `removed-bg.${ext}`;

  return (
    <div className="space-y-6">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept="image/jpeg,image/png,image/webp"
        label="Upload image to remove background"
        hint="Runs locally in browser (WebGPU/WASM). First run downloads ~170 MB segmentation weights once."
        error={error}
        disabled={processing}
      />

      {statusMsg && (
        <div className="border border-black bg-secondary/40 px-3 py-2 font-mono text-xs flex items-center gap-2">
          <Sparkles size={14} className="shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {usedFallback && (
        <div className="border border-black bg-amber-100 px-3 py-2 font-mono text-xs flex items-start gap-2">
          <AlertTriangle size={14} className="shrink-0 mt-0.5" />
          <span>
            Neural segmentation model could not be loaded (offline or blocked). Local plain-backdrop matte was used instead; results work best on solid backgrounds.
          </span>
        </div>
      )}

      {image && outputUrl && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <BackgroundSelector
              value={backgroundColor}
              allowTransparent
              onChange={setBackgroundColor}
            />

            <div className="border border-black bg-background p-3 space-y-2 font-mono text-xs">
              <div className="flex justify-between">
                <span className="font-bold uppercase">Edge Refinement</span>
                <span>{edgeThreshold}</span>
              </div>
              <input
                type="range"
                min={60}
                max={200}
                value={edgeThreshold}
                onChange={(e) => setEdgeThreshold(parseInt(e.target.value, 10))}
                className="w-full accent-black"
              />
            </div>
          </div>

          <div className="lg:col-span-7 border border-black bg-background p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-black/15 pb-2 font-mono text-xs">
              <span className="font-bold uppercase">
                Preview {outputBlob ? `(${formatBytes(outputBlob.size)})` : ""}
              </span>
              <div className="flex border border-black text-[10px] font-bold uppercase">
                <button
                  type="button"
                  onClick={() => setCompareMode("after")}
                  className={`px-2.5 py-1 ${compareMode === "after" ? "bg-black text-white" : "bg-background"}`}
                >
                  After
                </button>
                <button
                  type="button"
                  onClick={() => setCompareMode("before")}
                  className={`px-2.5 py-1 border-l border-black ${compareMode === "before" ? "bg-black text-white" : "bg-background"}`}
                >
                  Before
                </button>
              </div>
            </div>

            <div className="border border-black/20 p-4 flex justify-center min-h-[240px] bg-[linear-gradient(45deg,#e5e7eb_25%,transparent_25%,transparent_75%,#e5e7eb_75%,#e5e7eb),linear-gradient(45deg,#e5e7eb_25%,transparent_25%,transparent_75%,#e5e7eb_75%,#e5e7eb)] bg-[length:16px_16px] bg-[position:0_0,8px_8px]">
              <img
                src={compareMode === "after" ? outputUrl : image.previewUrl}
                alt="Background removal preview"
                className="max-h-80 max-w-full object-contain"
              />
            </div>

            <button
              type="button"
              disabled={!outputBlob || processing}
              onClick={() => outputBlob && triggerBlobDownload(outputBlob, outName)}
              className="w-full border border-black bg-accent text-black font-mono text-xs font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-colors"
            >
              <Download size={15} />
              Download {ext.toUpperCase()}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
