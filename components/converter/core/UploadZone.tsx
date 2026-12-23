import React, { useRef, useState } from "react";
import { Image as ImageIcon } from "lucide-react";

interface UploadZoneProps {
  onFilesAdded: (files: FileList) => void;
  inputExtensions: string[];
}

export default function UploadZone({ onFilesAdded, inputExtensions }: UploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesAdded(e.target.files);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesAdded(e.dataTransfer.files);
    }
  };

  const extensionLabel = inputExtensions.map(ext => ext.toUpperCase().replace(".", "")).join(", ");

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
      onDragLeave={() => setIsDragOver(false)}
      onClick={() => fileInputRef.current?.click()}
      className={`border-2 border-dashed border-black flex flex-col items-center justify-center py-14 px-4 transition-all duration-200 cursor-pointer ${
        isDragOver ? "bg-accent/15 scale-[0.99]" : "bg-background hover:bg-secondary/40"
      }`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={inputExtensions.join(",")}
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
      <ImageIcon className="w-12 h-12 mb-4 text-foreground" />
      <p className="font-mono text-sm font-bold uppercase tracking-wider text-center">
        Select or Drag & Drop {extensionLabel} images
      </p>
      <p className="font-mono text-[10px] text-muted-foreground mt-2 uppercase tracking-wide">
        Supports up to 100 images • Processed locally
      </p>
    </div>
  );
}
