"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export function BugReportHelper() {
  const [toolUrl, setToolUrl] = useState("");
  const [issue, setIssue] = useState("");
  const [expected, setExpected] = useState("");
  const [copied, setCopied] = useState(false);

  const generateReportText = () => {
    const ua = typeof navigator !== "undefined" ? navigator.userAgent : "Unknown";
    return [
      "ToolsAtZero Bug Report",
      `Tool URL: ${toolUrl || "(not specified)"}`,
      `Browser/Device: ${ua}`,
      `Issue Observed: ${issue || "(describe what happened)"}`,
      `Expected Behavior: ${expected || "(describe expected result)"}`,
    ].join("\n");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generateReportText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section className="border-2 border-black p-5 bg-background space-y-4">
      <h2 className="font-editorial text-xl font-bold uppercase">
        Prepare Diagnostic Report (Local Copy)
      </h2>
      <p className="text-xs font-mono text-muted-foreground">
        This static site has no automated form backend; prepare and copy your report locally instead of submitting into a black-hole form.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
        <label className="space-y-1 block">
          <span className="font-bold uppercase block">Tool Name or URL</span>
          <input
            type="text"
            value={toolUrl}
            onChange={(e) => setToolUrl(e.target.value)}
            placeholder="https://toolsatzero.com/tools/..."
            className="w-full border border-black px-3 py-2 bg-background min-h-[44px]"
          />
        </label>
        <label className="space-y-1 block">
          <span className="font-bold uppercase block">Expected Behavior</span>
          <input
            type="text"
            value={expected}
            onChange={(e) => setExpected(e.target.value)}
            placeholder="Should export compressed PDF..."
            className="w-full border border-black px-3 py-2 bg-background min-h-[44px]"
          />
        </label>
      </div>

      <label className="space-y-1 block font-mono text-xs">
        <span className="font-bold uppercase block">Issue Description &amp; File Specs (No Confidential Files)</span>
        <textarea
          rows={3}
          value={issue}
          onChange={(e) => setIssue(e.target.value)}
          placeholder="Example: 8 MB PDF failed with..."
          className="w-full border border-black px-3 py-2 bg-background"
        />
      </label>

      <button
        type="button"
        onClick={handleCopy}
        className="min-h-[44px] inline-flex items-center gap-2 border border-black bg-accent px-4 py-2 font-mono text-xs font-bold uppercase hover:bg-black hover:text-accent transition-colors cursor-pointer"
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
        <span>{copied ? "Copied Diagnostic Template" : "Copy Diagnostic Report"}</span>
      </button>
    </section>
  );
}
