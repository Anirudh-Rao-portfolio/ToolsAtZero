"use client";

import { useRef, useState } from "react";
import { Upload, ShieldCheck, AlertTriangle } from "lucide-react";

interface UploadZoneProps {
  onFilesSelected: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  label?: string;
  hint?: string;
  error?: string | null;
  disabled?: boolean;
}

export function UploadZone({
  onFilesSelected,
  accept = "image/jpeg,image/png,image/webp",
  multiple = false,
  label = "Drop image here or click to browse",
  hint = "Supports JPG, JPEG, PNG. Max 30 MB per file.",
  error,
  disabled = false,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const arr = Array.from(fileList);
    onFilesSelected(multiple ? arr : [arr[0]]);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (!disabled) handleFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed border-black p-6 sm:p-8 text-center cursor-pointer transition-colors ${
          isDragging ? "bg-accent/30" : "bg-secondary/40 hover:bg-secondary/80"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        <div className="flex flex-col items-center gap-2">
          <div className="w-10 h-10 border border-black bg-accent flex items-center justify-center">
            <Upload size={18} className="text-black" />
          </div>
          <p className="font-mono text-xs sm:text-sm font-bold uppercase text-foreground">
            {label}
          </p>
          <p className="font-mono text-[11px] text-muted-foreground">{hint}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 border border-black bg-secondary/50 px-3 py-2 font-mono text-[11px] text-foreground">
        <ShieldCheck size={14} className="text-green-700 shrink-0" />
        <span>
          Your documents are processed locally in your browser. They are not uploaded to our servers.
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 border border-black bg-destructive/10 px-3 py-2.5 font-mono text-xs text-destructive"
        >
          <AlertTriangle size={15} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
