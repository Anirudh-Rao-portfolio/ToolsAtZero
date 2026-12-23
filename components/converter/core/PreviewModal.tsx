import React, { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { FileItem } from "../types";

interface PreviewModalProps {
  item: FileItem;
  onClose: () => void;
  formatSize: (bytes: number) => string;
}

function LazyPreviewImage({ blob }: { blob: Blob }) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    const objectUrl = URL.createObjectURL(blob);
    setUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [blob]);

  if (!url) {
    return <Loader2 className="w-8 h-8 animate-spin" />;
  }

  return (
    <img
      src={url}
      alt="High Res Converted Preview"
      className="max-h-[50vh] max-w-full object-contain border border-black"
    />
  );
}

export default function PreviewModal({ item, onClose, formatSize }: PreviewModalProps) {
  const decodeCand = item.diagnostics?.candidates?.find((c: any) => c.decodeStatus === "Success");
  const resolution = decodeCand ? `${decodeCand.width}x${decodeCand.height}` : "Unknown";

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 font-mono uppercase text-xs font-bold"
      onClick={onClose}
    >
      <div 
        className="bg-background border-2 border-black max-w-2xl w-full p-4 relative shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-2 right-2 border border-black p-1 bg-secondary hover:bg-accent focus:outline-none"
          aria-label="Close Preview"
        >
          <X className="w-4 h-4" />
        </button>
        <h3 className="font-editorial text-lg font-black">{item.name}</h3>
        
        <div className="border border-black bg-secondary/10 flex items-center justify-center p-2 min-h-64 max-h-[60vh] overflow-hidden">
          {item.blob && (
            <LazyPreviewImage blob={item.blob} />
          )}
        </div>
        
        <div className="grid grid-cols-2 gap-2 text-[10px] uppercase font-mono tracking-tight bg-secondary/35 p-2 border border-black">
          <div>Original Size: {formatSize(item.size)}</div>
          <div>Output Size: {item.blob ? formatSize(item.blob.size) : "N/A"}</div>
          <div>Compression: {item.blob ? `${((1 - (item.blob.size / item.size)) * 100).toFixed(0)}% space saved` : "N/A"}</div>
          <div>Dimensions: {resolution}</div>
        </div>
      </div>
    </div>
  );
}
