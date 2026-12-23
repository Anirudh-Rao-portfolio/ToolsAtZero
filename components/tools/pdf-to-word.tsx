"use client";

import { useState } from "react";
import {
  extractPdfToDocx,
  renderPdfThumbnails,
  validatePdfFile,
  type ExtractedPdfPage,
} from "@/lib/document-tools/pdf/pdf-engine";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { formatBytes } from "@/lib/document-tools/image/image-dimensions";
import { UploadZone } from "@/components/document-tools/UploadZone";
import { FileText, Download, AlertTriangle, ScanText } from "lucide-react";

export default function PdfToWordTool() {
  const [fileName, setFileName] = useState<string>("");
  const [pdfBuffer, setPdfBuffer] = useState<ArrayBuffer | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [previewThumb, setPreviewThumb] = useState<string | null>(null);

  const [useOcr, setUseOcr] = useState<boolean>(false);
  const [ocrLang, setOcrLang] = useState<string>("eng");

  const [converting, setConverting] = useState<boolean>(false);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [progressMsg, setProgressMsg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const [docxBlob, setDocxBlob] = useState<Blob | null>(null);
  const [extractedPages, setExtractedPages] = useState<ExtractedPdfPage[]>([]);
  const [isLikelyScanned, setIsLikelyScanned] = useState<boolean>(false);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setDocxBlob(null);
    setExtractedPages([]);
    setIsLikelyScanned(false);

    try {
      const buf = await validatePdfFile(files[0]);
      setFileName(files[0].name);
      setPdfBuffer(buf);

      const preview = await renderPdfThumbnails(buf, { scale: 0.35, maxPages: 1 });
      setPageCount(preview.pageCount);
      setPreviewThumb(preview.thumbnails[0]?.dataUrl || null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to read PDF. Ensure it is not password-protected or corrupted."
      );
      setPdfBuffer(null);
      setPreviewThumb(null);
    }
  };

  const handleConvert = async () => {
    if (!pdfBuffer) return;
    setError(null);
    setConverting(true);
    setProgressPct(0);
    setProgressMsg("Starting conversion...");

    try {
      const res = await extractPdfToDocx(pdfBuffer, {
        useOcrIfScanned: useOcr,
        ocrLanguage: ocrLang,
        onProgress: (pct, msg) => {
          setProgressPct(pct);
          setProgressMsg(msg);
        },
      });
      setDocxBlob(res.docxBlob);
      setExtractedPages(res.pages);
      setIsLikelyScanned(res.isLikelyScanned);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conversion failed.");
    } finally {
      setConverting(false);
    }
  };

  const outFilename = fileName.replace(/\.pdf$/i, "") + ".docx";

  return (
    <div className="space-y-6">
      <UploadZone
        onFilesSelected={handleFilesSelected}
        accept="application/pdf,.pdf"
        label="Upload PDF to convert to Word (.docx)"
        hint="Supports text-based PDFs and scanned PDFs (via optional local OCR)."
        error={error}
        disabled={converting}
      />

      {pdfBuffer && (
        <div className="border border-black bg-background p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/15 pb-3">
            <div className="flex items-center gap-3">
              {previewThumb && (
                <img
                  src={previewThumb}
                  alt="First page preview"
                  className="w-12 h-16 object-contain border border-black/30 bg-secondary"
                />
              )}
              <div className="font-mono text-xs">
                <p className="font-bold">{fileName}</p>
                <p className="text-muted-foreground">{pageCount} page(s)</p>
              </div>
            </div>
          </div>

          {/* OCR Settings */}
          <div className="border border-black bg-secondary/40 p-3 space-y-2 font-mono text-xs">
            <label className="flex items-center gap-2 cursor-pointer font-bold">
              <input
                type="checkbox"
                checked={useOcr}
                onChange={(e) => setUseOcr(e.target.checked)}
                className="accent-black"
              />
              <ScanText size={14} />
              <span>Enable local OCR if PDF is scanned (image-only)</span>
            </label>

            {useOcr && (
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[11px] text-muted-foreground">OCR Language:</span>
                <select
                  value={ocrLang}
                  onChange={(e) => setOcrLang(e.target.value)}
                  className="border border-black bg-background px-2 py-1 text-xs"
                >
                  <option value="eng">English (eng)</option>
                  <option value="hin">Hindi (hin)</option>
                  <option value="spa">Spanish (spa)</option>
                  <option value="fra">French (fra)</option>
                  <option value="deu">German (deu)</option>
                </select>
              </div>
            )}

            <p className="text-[10px] text-muted-foreground">
              Text extraction reads embedded PDF text directly. Scanned PDFs require OCR, which downloads language data locally on first run. Complex multi-column tables and graphics may simplify into paragraphs.
            </p>
          </div>

          {converting && (
            <div className="space-y-1.5 font-mono text-xs">
              <div className="flex justify-between">
                <span>{progressMsg}</span>
                <span className="font-bold">{progressPct}%</span>
              </div>
              <div className="w-full h-3 border border-black bg-secondary">
                <div
                  className="h-full bg-accent transition-all duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={converting}
            onClick={() => void handleConvert()}
            className="w-full border border-black bg-black text-white font-mono text-xs font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-accent hover:text-black transition-colors disabled:opacity-50"
          >
            <FileText size={15} />
            {converting ? "Converting..." : "Convert PDF to Word (.docx)"}
          </button>

          {isLikelyScanned && !useOcr && (
            <div className="flex items-start gap-2 border border-black bg-amber-100 p-3 font-mono text-xs">
              <AlertTriangle size={15} className="shrink-0 mt-0.5" />
              <span>
                This PDF appears to be scanned (very little embedded text found). Enable the OCR option above and convert again to extract text from page images.
              </span>
            </div>
          )}

          {docxBlob && (
            <div className="border border-black bg-secondary/30 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <span className="font-bold uppercase">
                  DOCX Ready ({formatBytes(docxBlob.size)})
                </span>
                <span className="text-muted-foreground">
                  {extractedPages.length} page(s) processed
                </span>
              </div>

              <div className="max-h-48 overflow-y-auto border border-black/20 bg-white p-3 font-mono text-[11px] space-y-2">
                {extractedPages.slice(0, 3).map((p) => (
                  <div key={p.pageNumber}>
                    <strong className="block text-[10px] uppercase text-muted-foreground">
                      Page {p.pageNumber} {p.usedOcr ? "(OCR)" : "(Text)"}
                    </strong>
                    <p className="text-foreground">
                      {p.paragraphs.slice(0, 4).join(" ") || "[No text found]"}
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => triggerBlobDownload(docxBlob, outFilename)}
                className="w-full border border-black bg-accent text-black font-mono text-xs font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-colors"
              >
                <Download size={15} />
                Download {outFilename}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
