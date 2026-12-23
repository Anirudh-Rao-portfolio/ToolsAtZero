import React from "react";
import { FileItem } from "../types";

interface SummaryProps {
  fileItems: FileItem[];
  doneCount: number;
  errorCount: number;
  successRate: number;
  avgTime: number;
  throughput: string;
  formatSize: (bytes: number) => string;
}

export default function Summary({
  fileItems,
  doneCount,
  errorCount,
  successRate,
  avgTime,
  throughput,
  formatSize
}: SummaryProps) {
  const completedFiles = fileItems.filter((f) => f.status === "done" && f.blob);
  if (completedFiles.length === 0) return null;

  const totalOrigSize = completedFiles.reduce((sum, f) => sum + f.size, 0);
  const totalOutSize = completedFiles.reduce((sum, f) => sum + f.blob!.size, 0);
  const totalSpaceSaved = totalOrigSize > totalOutSize ? totalOrigSize - totalOutSize : 0;
  const avgSpaceSavedPercent = totalOrigSize > 0 ? Math.round((totalSpaceSaved / totalOrigSize) * 100) : 0;

  const reductions = completedFiles.map((f) => ((1 - (f.blob!.size / f.size)) * 100));
  const largestReduction = reductions.length > 0 ? Math.max(...reductions) : 0;
  const smallestReduction = reductions.length > 0 ? Math.min(...reductions) : 0;

  return (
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
  );
}
