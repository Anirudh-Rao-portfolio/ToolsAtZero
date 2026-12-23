import React from "react";

interface ProgressBarProps {
  overallProgress: number;
  doneCount: number;
  totalCount: number;
  errorCount: number;
  isProcessing: boolean;
}

export default function ProgressBar({
  overallProgress,
  doneCount,
  totalCount,
  errorCount,
  isProcessing
}: ProgressBarProps) {
  if (!isProcessing && doneCount === 0 && errorCount === 0) return null;

  return (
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
  );
}
