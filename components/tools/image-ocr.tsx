"use client";

import { useEffect, useRef, useState } from "react";
import { Document, Packer, Paragraph } from "docx";
import type { LoadedImage } from "@/lib/document-tools/types";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { UploadZone } from "@/components/document-tools/UploadZone";
import { Copy, Check, Download, ScanText } from "lucide-react";

export default function ImageOcrTool() {
  const [images, setImages] = useState<LoadedImage[]>([]);
  const [lang, setLang] = useState<string>("eng");
  const [extractedText, setExtractedText] = useState<string>("");
  const [processing, setProcessing] = useState<boolean>(false);
  const [progressMsg, setProgressMsg] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const imagesRef = useRef<LoadedImage[]>([]);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => releaseLoadedImage(img));
    };
  }, []);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setExtractedText("");
    const loaded: LoadedImage[] = [];
    for (const f of files.slice(0, 10)) {
      try {
        loaded.push(await loadImageFile(f, ["image/jpeg", "image/png", "image/webp"]));
      } catch (err) {
        setError(err instanceof Error ? err.message : `Failed to load ${f.name}`);
      }
    }
    if (loaded.length > 0) {
      imagesRef.current.forEach((img) => releaseLoadedImage(img));
      setImages(loaded);
    }
  };

  const runOcr = async () => {
    if (images.length === 0) return;
    setError(null);
    setProcessing(true);
    setProgressMsg(`Loading ${lang} OCR engine...`);

    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker(lang);
      const chunks: string[] = [];

      try {
        for (let i = 0; i < images.length; i++) {
          setProgressMsg(`Recognizing text in image ${i + 1} of ${images.length}...`);
          const {
            data: { text },
          } = await worker.recognize(images[i].previewUrl);
          chunks.push(
            images.length > 1 ? `--- ${images[i].name} ---\n${text.trim()}` : text.trim()
          );
        }
      } finally {
        await worker.terminate();
      }

      setExtractedText(chunks.join("\n\n"));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "OCR failed. First run requires downloading language data."
      );
    } finally {
      setProcessing(false);
      setProgressMsg("");
    }
  };

  const handleDownloadDocx = async () => {
    if (!extractedText) return;
    const paragraphs = extractedText
      .split(/\r?\n/)
      .map((line) => new Paragraph({ text: line }));
    const doc = new Document({ sections: [{ children: paragraphs }] });
    const blob = await Packer.toBlob(doc);
    triggerBlobDownload(blob, "extracted-text.docx");
  };

  return (
    <div className="space-y-6">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept="image/jpeg,image/png,image/webp"
        multiple
        label="Upload image(s) for OCR text extraction"
        hint="Supports JPG, PNG, WebP (up to 10 images). Runs locally via Tesseract.js."
        error={error}
        disabled={processing}
      />

      {images.length > 0 && (
        <div className="border border-black bg-background p-4 space-y-4 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-bold uppercase">OCR Language:</span>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="border border-black bg-background px-2 py-1.5"
              >
                <option value="eng">English (eng)</option>
                <option value="spa">Spanish (spa)</option>
                <option value="fra">French (fra)</option>
                <option value="deu">German (deu)</option>
                <option value="hin">Hindi (hin)</option>
              </select>
            </div>

            <button
              type="button"
              disabled={processing}
              onClick={() => void runOcr()}
              className="border border-black bg-accent text-black font-bold uppercase px-4 py-2 inline-flex items-center gap-1.5 hover:bg-black hover:text-white disabled:opacity-50"
            >
              <ScanText size={14} />
              {processing ? "Extracting..." : `Extract Text (${images.length})`}
            </button>
          </div>

          {processing && progressMsg && (
            <div className="border border-black bg-accent/20 px-3 py-2 font-bold">
              {progressMsg}
            </div>
          )}

          <p className="text-[10px] text-muted-foreground">
            Note: OCR accuracy depends on image sharpness, contrast, and clean printed fonts. Handwritten notes or skewed photos may contain recognition errors.
          </p>

          {extractedText && (
            <div className="space-y-3 pt-2 border-t border-black/15">
              <textarea
                rows={10}
                value={extractedText}
                onChange={(e) => setExtractedText(e.target.value)}
                className="w-full border border-black bg-secondary/20 p-3 font-mono text-xs"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard.writeText(extractedText);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="border border-black bg-background py-2 font-bold uppercase inline-flex items-center justify-center gap-1.5 hover:bg-secondary"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy Text"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerBlobDownload(
                      new Blob([extractedText], { type: "text/plain;charset=utf-8" }),
                      "extracted-text.txt"
                    )
                  }
                  className="border border-black bg-accent text-black py-2 font-bold uppercase inline-flex items-center justify-center gap-1.5 hover:bg-black hover:text-white"
                >
                  <Download size={14} /> Download TXT
                </button>
                <button
                  type="button"
                  onClick={() => void handleDownloadDocx()}
                  className="border border-black bg-black text-white py-2 font-bold uppercase inline-flex items-center justify-center gap-1.5 hover:bg-accent hover:text-black"
                >
                  <Download size={14} /> Download DOCX
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
