"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { tools } from "@/lib/tools";
import { Search, X } from "lucide-react";
import {
  getSearchIndex,
  searchToolsAndContent,
} from "@/lib/tools-engine/seo/search-index";
import * as LucideIcons from "lucide-react";

const ESSENTIAL_SLUGS = [
  "compress-pdf",
  "image-compressor",
  "pdf-to-word",
  "qr-generator",
  "word-counter",
  "json-formatter",
  "passport-photo-maker",
  "ebook-converter",
];

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        const target = e.target as HTMLElement | null;
        const isEditable =
          target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT" ||
            target.isContentEditable);
        if (!open && isEditable) return;
        e.preventDefault();
        onOpenChange(!open);
      }
      if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    const handleOpenEvent = () => onOpenChange(true);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("toolsatzero:open-command-palette", handleOpenEvent);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("toolsatzero:open-command-palette", handleOpenEvent);
    };
  }, [open, onOpenChange]);

  const handleSelect = useCallback(
    (href: string) => {
      onOpenChange(false);
      router.push(href);
    },
    [router, onOpenChange]
  );

  if (!open) return null;

  return (
    <CommandPaletteInner
      onClose={() => onOpenChange(false)}
      onSelect={handleSelect}
    />
  );
}

function CommandPaletteInner({
  onClose,
  onSelect,
}: {
  onClose: () => void;
  onSelect: (href: string) => void;
}) {
  const [query, setQuery] = useState("");
  const searchIndex = getSearchIndex();
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    return () => {
      const prev = previousFocusRef.current;
      if (prev && document.contains(prev) && typeof prev.focus === "function") {
        prev.focus();
      } else {
        document.getElementById("main-content")?.focus();
      }
    };
  }, []);

  const filtered = query.trim()
    ? searchToolsAndContent(query, searchIndex).slice(0, 30)
    : searchIndex.filter((i) => i.type === "tool" && ESSENTIAL_SLUGS.includes(i.slug));

  const inputRef = useCallback((node: HTMLInputElement | null) => {
    if (node) node.focus();
  }, []);

  return (
    <>
      <div
        className="fixed inset-0 z-[100] bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-0 z-[101] flex items-start justify-center pt-2 sm:pt-[10vh] px-2 sm:px-4">
        <div
          className="w-full max-w-lg editorial-border bg-background overflow-hidden flex flex-col max-h-[82vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Search tools and categories"
        >
          {/* Search Input */}
          <div className="flex items-center gap-2 px-3 editorial-border-b bg-background">
            <Search className="w-4 h-4 text-foreground shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools (e.g. compress pdf, resize)..."
              aria-label="Search tools"
              className="flex-1 min-w-0 py-3 bg-transparent text-foreground font-mono text-sm placeholder:text-muted-foreground outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center border-l border-black/15 font-mono text-[10px] font-bold uppercase text-foreground hover:bg-accent"
            >
              Close
            </button>
          </div>

          <div className="sr-only" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "result" : "results"} available.
          </div>

          {!query.trim() && (
            <div className="px-3 py-2 bg-secondary/50 editorial-border-b font-mono text-[10px] font-bold uppercase text-muted-foreground">
              Everyday Essentials — or type a task (e.g. &quot;make image smaller&quot;)
            </div>
          )}

          {/* Results */}
          <div className="overflow-y-auto flex-1">
            {filtered.length === 0 ? (
              <div className="px-4 py-8 text-center space-y-2 font-mono">
                <p className="text-sm font-bold text-foreground">No matching tools found.</p>
                <p className="text-xs text-muted-foreground">
                  Try &quot;compress pdf&quot;, &quot;resize image&quot;, &quot;qr&quot;, or &quot;json&quot;.
                </p>
              </div>
            ) : (
              filtered.map((item, index) => {
                const matchedTool =
                  item.type === "tool" ? tools.find((t) => t.slug === item.slug) : null;
                const Icon =
                  matchedTool?.icon ||
                  (item.type === "category"
                    ? LucideIcons.Layers
                    : item.type === "hub"
                      ? LucideIcons.Sparkles
                      : item.type === "guide"
                        ? LucideIcons.BookOpen
                        : LucideIcons.FileText);

                return (
                  <button
                    key={`${item.type}-${item.slug}`}
                    type="button"
                    onClick={() => onSelect(item.href)}
                    className={`w-full min-h-[52px] flex items-center gap-3 px-3 py-2.5 text-left hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer ${
                      index < filtered.length - 1 ? "editorial-border-b" : ""
                    }`}
                  >
                    <div className="w-8 h-8 editorial-border flex items-center justify-center shrink-0 bg-muted">
                      <Icon className="w-4 h-4 text-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {item.title}
                        </p>
                        <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 border border-black/15 bg-secondary text-muted-foreground shrink-0 select-none">
                          {item.type}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}
