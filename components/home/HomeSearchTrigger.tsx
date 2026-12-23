"use client";

import { Search } from "lucide-react";

const QUICK_EXAMPLES = [
  "Compress PDF",
  "Resize image",
  "JPG to PNG",
  "Word counter",
];

function openGlobalCommandPalette() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("toolsatzero:open-command-palette"));
  }
}

export function HomeSearchTrigger() {
  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={openGlobalCommandPalette}
        aria-label="Search tools or describe what you need"
        className="w-full min-h-[48px] flex items-center justify-between gap-3 px-4 border-2 border-black bg-background hover:bg-accent/20 text-left transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Search className="w-4 h-4 text-foreground shrink-0" />
          <span className="font-mono text-xs sm:text-sm text-muted-foreground truncate">
            Search tools or describe what you need...
          </span>
        </span>
        <span className="shrink-0 font-mono text-[10px] font-bold uppercase px-2 py-1 bg-accent text-black border border-black">
          Search
        </span>
      </button>

      <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
        <span className="text-muted-foreground uppercase font-bold mr-1">Try:</span>
        {QUICK_EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={openGlobalCommandPalette}
            className="border border-black/30 bg-secondary/60 hover:bg-accent px-2 py-1 text-foreground transition-colors"
          >
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}
