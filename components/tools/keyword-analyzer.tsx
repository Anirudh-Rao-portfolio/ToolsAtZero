"use client";

import { useState } from "react";
import {
  analyzeHtmlKeywords,
  validatePublicHttpUrl,
  type KeywordAnalysisReport,
} from "@/lib/document-tools/seo/html-analyzer";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import { Search, Download, AlertTriangle } from "lucide-react";

export default function KeywordAnalyzerTool() {
  const [url, setUrl] = useState("https://example.com");
  const [htmlInput, setHtmlInput] = useState("");
  const [report, setReport] = useState<KeywordAnalysisReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetch = async () => {
    setError(null);
    const check = validatePublicHttpUrl(url);
    if (!check.valid || !check.normalized) {
      setError(check.error || "Invalid URL.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(check.normalized);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      setHtmlInput(text);
      setReport(analyzeHtmlKeywords(text));
    } catch {
      setError(
        "Browser CORS blocked direct URL fetch. Paste the page HTML or article text below to analyze on-page keywords locally."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = () => {
    setError(null);
    if (!htmlInput.trim()) {
      setError("Paste HTML or page text first.");
      return;
    }
    setReport(analyzeHtmlKeywords(htmlInput));
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="border border-black bg-background p-4 space-y-3">
        <span className="block font-bold uppercase">On-Page Keyword Frequency & Placement</span>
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
            onClick={() => void handleFetch()}
            className="border border-black bg-black text-white font-bold uppercase px-4 py-2 inline-flex items-center justify-center gap-1.5 hover:bg-accent hover:text-black"
          >
            <Search size={13} /> {loading ? "Fetching..." : "Fetch URL"}
          </button>
        </div>

        <textarea
          rows={6}
          value={htmlInput}
          onChange={(e) => setHtmlInput(e.target.value)}
          placeholder="Paste HTML source or plain page content..."
          className="w-full border border-black bg-secondary/20 p-2.5"
        />

        <button
          type="button"
          onClick={handleAnalyze}
          className="border border-black bg-accent text-black font-bold uppercase px-4 py-2 hover:bg-black hover:text-white"
        >
          Analyze Keywords
        </button>

        <p className="text-[10px] text-muted-foreground">
          Note: Measures on-page keyword frequency, density, and Title/Meta/H1 placement. Does not fabricate external search volume or keyword difficulty.
        </p>

        {error && (
          <div className="flex items-start gap-2 border border-black bg-amber-100 p-3">
            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {report && (
        <div className="space-y-4">
          <div className="border border-black bg-secondary/40 p-3">
            <strong>Analyzed Tokens:</strong> {report.wordCount} non-stop words
          </div>

          <div className="border border-black bg-background overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-accent border-b border-black text-[10px] uppercase">
                  <th className="p-2">Keyword</th>
                  <th className="p-2">Count</th>
                  <th className="p-2">Density</th>
                  <th className="p-2">Title</th>
                  <th className="p-2">Meta</th>
                  <th className="p-2">H1</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/15">
                {report.topKeywords.map((k) => (
                  <tr key={k.word}>
                    <td className="p-2 font-bold">{k.word}</td>
                    <td className="p-2">{k.count}</td>
                    <td className="p-2">{k.densityPct}%</td>
                    <td className="p-2">{k.inTitle ? "Yes" : "No"}</td>
                    <td className="p-2">{k.inMeta ? "Yes" : "No"}</td>
                    <td className="p-2">{k.inH1 ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {report.topBigrams.length > 0 && (
            <div className="border border-black bg-background p-4 space-y-2">
              <span className="block font-bold uppercase">Top 2-Word Phrases</span>
              <div className="flex flex-wrap gap-2">
                {report.topBigrams.map((b) => (
                  <span key={b.phrase} className="border border-black bg-secondary/50 px-2 py-1">
                    {b.phrase} ({b.count})
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              triggerBlobDownload(
                new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }),
                "keyword-analysis.json"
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
