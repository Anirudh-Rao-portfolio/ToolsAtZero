"use client";

import { useState } from "react";
import {
  analyzeHtmlForSeo,
  validatePublicHttpUrl,
  type SeoAuditReport,
} from "@/lib/document-tools/seo/html-analyzer";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { Search, Download, AlertTriangle, CheckCircle2 } from "lucide-react";

export default function SeoAuditTool() {
  const [url, setUrl] = useState("https://example.com");
  const [htmlInput, setHtmlInput] = useState("");
  const [report, setReport] = useState<SeoAuditReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetchUrl = async () => {
    setError(null);
    const check = validatePublicHttpUrl(url);
    if (!check.valid || !check.normalized) {
      setError(check.error || "Invalid URL.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(check.normalized, { method: "GET" });
      if (!res.ok) throw new Error(`HTTP ${res.status} received.`);
      const text = await res.text();
      setHtmlInput(text);
      setReport(analyzeHtmlForSeo(text, check.normalized));
    } catch {
      setError(
        "Browser CORS policy blocked direct fetching of that external URL. Paste the page's HTML source (Ctrl+U / View Source) below to run a full on-page audit locally."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeHtml = () => {
    setError(null);
    if (!htmlInput.trim()) {
      setError("Paste page HTML source first.");
      return;
    }
    setReport(analyzeHtmlForSeo(htmlInput, url));
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="border border-black bg-background p-4 space-y-3">
        <span className="block font-bold uppercase">1. Fetch Public URL (CORS-permitting) or Paste HTML</span>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 border border-black px-3 py-2 bg-background"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleFetchUrl()}
            className="border border-black bg-black text-white font-bold uppercase px-4 py-2 inline-flex items-center justify-center gap-1.5 hover:bg-accent hover:text-black"
          >
            <Search size={13} /> {loading ? "Fetching..." : "Fetch & Audit"}
          </button>
        </div>

        <textarea
          rows={6}
          value={htmlInput}
          onChange={(e) => setHtmlInput(e.target.value)}
          placeholder="Or paste full HTML source here (works for any site regardless of CORS)..."
          className="w-full border border-black bg-secondary/20 p-2.5"
        />

        <button
          type="button"
          onClick={handleAnalyzeHtml}
          className="border border-black bg-accent text-black font-bold uppercase px-4 py-2 hover:bg-black hover:text-white"
        >
          Analyze Pasted HTML
        </button>

        {error && (
          <div className="flex items-start gap-2 border border-black bg-amber-100 p-3">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {report && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="border border-black bg-secondary/40 p-3">
              <span className="text-[10px] uppercase text-muted-foreground block">Title Length</span>
              <strong className="text-sm">{report.titleLength} chars</strong>
            </div>
            <div className="border border-black bg-secondary/40 p-3">
              <span className="text-[10px] uppercase text-muted-foreground block">Meta Desc</span>
              <strong className="text-sm">{report.metaDescriptionLength} chars</strong>
            </div>
            <div className="border border-black bg-secondary/40 p-3">
              <span className="text-[10px] uppercase text-muted-foreground block">H1 Tags / Words</span>
              <strong className="text-sm">{report.h1Count} H1 · {report.wordCount} words</strong>
            </div>
            <div className="border border-black bg-secondary/40 p-3">
              <span className="text-[10px] uppercase text-muted-foreground block">Schema / Alt Issues</span>
              <strong className="text-sm">{report.jsonLdCount} JSON-LD · {report.imagesMissingAlt} missing alt</strong>
            </div>
          </div>

          <div className="border border-black bg-background p-4 space-y-2">
            <span className="block font-bold uppercase">Technical Metadata</span>
            <p><strong>Title:</strong> {report.title || "Missing"}</p>
            <p><strong>Meta Description:</strong> {report.metaDescription || "Missing"}</p>
            <p><strong>Canonical:</strong> {report.canonical || "Missing"}</p>
            <p><strong>Robots:</strong> {report.robots || "Not specified (index, follow default)"}</p>
            <p><strong>Viewport:</strong> {report.viewport || "Missing"}</p>
            <p><strong>Links:</strong> {report.internalLinks} internal · {report.externalLinks} external</p>
            <p><strong>Open Graph Tags:</strong> {Object.keys(report.ogTags).length} detected</p>
          </div>

          <div className="border border-black bg-background p-4 space-y-2">
            <span className="block font-bold uppercase">Recommendations</span>
            {report.recommendations.length === 0 ? (
              <p className="flex items-center gap-1.5 text-green-700 font-bold">
                <CheckCircle2 size={14} /> Core on-page SEO checks look good!
              </p>
            ) : (
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                {report.recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              triggerBlobDownload(
                new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }),
                "seo-audit-report.json"
              )
            }
            className="border border-black bg-black text-white font-bold uppercase px-4 py-2.5 inline-flex items-center gap-1.5 hover:bg-accent hover:text-black"
          >
            <Download size={14} /> Export JSON Report
          </button>
        </div>
      )}
    </div>
  );
}
