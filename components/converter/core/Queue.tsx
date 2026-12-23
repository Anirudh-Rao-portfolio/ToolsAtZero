import React from "react";
import { Search } from "lucide-react";
import { FileItem } from "../types";
import QueueItem from "./QueueItem";

interface QueueProps {
  fileItems: FileItem[];
  expandedDiagnostics: Set<string>;
  onToggleDiagnostics: (id: string) => void;
  onRemove: (id: string) => void;
  onSelectChange: (id: string, selected: boolean) => void;
  onPreview: (item: FileItem) => void;
  onDownload: (item: FileItem) => void;
  onCopyDiagnostics: (item: FileItem) => void;
  formatSize: (bytes: number) => string;
  isProcessing: boolean;
  
  statusFilter: "all" | "queued" | "reading" | "done" | "error" | "retrying";
  setStatusFilter: (filter: "all" | "queued" | "reading" | "done" | "error" | "retrying") => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  totalCount: number;
  queuedCount: number;
  processingCount: number;
  doneCount: number;
  retryingCount: number;
  errorCount: number;
}

export default function Queue({
  fileItems,
  expandedDiagnostics,
  onToggleDiagnostics,
  onRemove,
  onSelectChange,
  onPreview,
  onDownload,
  onCopyDiagnostics,
  formatSize,
  isProcessing,
  statusFilter,
  setStatusFilter,
  searchQuery,
  setSearchQuery,
  totalCount,
  queuedCount,
  processingCount,
  doneCount,
  retryingCount,
  errorCount
}: QueueProps) {
  const filteredItems = fileItems.filter((item) => {
    const matchesQuery = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (statusFilter === "all") return matchesQuery;
    if (statusFilter === "done") return matchesQuery && item.status === "done";
    if (statusFilter === "error") return matchesQuery && item.status === "error";
    if (statusFilter === "reading") return matchesQuery && ["reading", "extracting", "encoding"].includes(item.status);
    if (statusFilter === "queued") return matchesQuery && item.status === "queued";
    if (statusFilter === "retrying") return matchesQuery && item.retryCount && item.retryCount > 0 && item.status !== "done" && item.status !== "error";
    return matchesQuery;
  });

  return (
    <div className="space-y-3">
      {/* Search & Filter bar */}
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
        {filteredItems.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground font-mono text-xs uppercase">
            No files found
          </div>
        ) : (
          filteredItems.map((item) => (
            <QueueItem
              key={item.id}
              item={item}
              expanded={expandedDiagnostics.has(item.id)}
              onToggleDiagnostics={() => onToggleDiagnostics(item.id)}
              onRemove={() => onRemove(item.id)}
              onSelectChange={(selected) => onSelectChange(item.id, selected)}
              onPreview={() => onPreview(item)}
              onDownload={() => onDownload(item)}
              onCopyDiagnostics={() => onCopyDiagnostics(item)}
              formatSize={formatSize}
              isProcessing={isProcessing}
            />
          ))
        )}
      </div>
    </div>
  );
}
