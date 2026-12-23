"use client";

import Link from "next/link";
import { Search, Menu, X } from "lucide-react";
import { CommandPalette } from "@/components/command-palette";
import { useState } from "react";
import { Logo } from "@/components/logo";

const NAV_ITEMS = [
  { label: "PDF", fullLabel: "PDF Tools", href: "/pdf-tools" },
  { label: "Image", fullLabel: "Image Tools", href: "/image-tools" },
  { label: "Dev", fullLabel: "Developer Tools", href: "/developer-tools" },
  { label: "Text", fullLabel: "Text Tools", href: "/text-tools" },
  { label: "Calc", fullLabel: "Calculators", href: "/calculators" },
  { label: "Web", fullLabel: "Web Tools", href: "/web-tools" },
  { label: "Time", fullLabel: "Time Tools", href: "/time-tools" },
];

export function Header() {
  const [commandOpen, setCommandOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 bg-background editorial-border-b">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 h-14">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-1.5 sm:gap-2 shrink-0 group min-h-[44px]">
            <Logo className="w-5 h-5 sm:w-6 sm:h-6 text-foreground transition-transform duration-500 group-hover:rotate-45" />
            <span className="font-editorial text-base sm:text-xl font-black tracking-tight text-foreground uppercase">
              ToolsAtZero
            </span>
          </Link>

          {/* Mobile Inline Search (~50% width on 360px+) */}
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Search tools"
            className="hidden min-[360px]:flex md:hidden flex-1 max-w-[54%] items-center gap-2 px-2.5 min-h-[40px] border border-black bg-secondary/40 text-muted-foreground hover:bg-accent hover:text-black font-mono text-[11px] truncate"
          >
            <Search className="w-3.5 h-3.5 text-foreground shrink-0" />
            <span className="truncate">Search tools...</span>
          </button>

          {/* Desktop Center Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-6 justify-center">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Search tools"
              className="w-full flex items-center justify-between px-4 py-1.5 min-h-[38px] border border-black bg-background text-muted-foreground hover:bg-accent hover:text-black transition-all font-mono text-xs cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-foreground" />
                <span>Search tools or tasks...</span>
              </div>
              <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-secondary text-[9px] font-mono text-foreground border border-black">
                Ctrl K
              </kbd>
            </button>
          </div>

          {/* Desktop Nav */}
          <nav aria-label="Primary categories" className="hidden lg:flex items-center h-full">
            <div className="flex items-center h-full border-r border-black">
              {NAV_ITEMS.slice(0, 5).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-3.5 text-xs font-mono uppercase font-bold text-foreground hover:bg-accent h-14 flex items-center transition-colors border-l border-black"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>

          {/* Mobile Menu Toggle (44x44 touch target) */}
          <div className="flex lg:hidden items-center shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(!drawerOpen)}
              aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={drawerOpen}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-black hover:bg-accent transition-colors"
            >
              {drawerOpen ? <X className="w-5 h-5 text-foreground" /> : <Menu className="w-5 h-5 text-foreground" />}
            </button>
          </div>
        </div>

        {/* 320px Ultra-Narrow Fallback Search Row */}
        <div className="min-[360px]:hidden px-3 pb-2">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Search tools"
            className="w-full flex items-center gap-2 px-3 min-h-[44px] border border-black bg-secondary/40 text-muted-foreground font-mono text-xs"
          >
            <Search className="w-3.5 h-3.5 text-foreground shrink-0" />
            <span>Search tools or tasks...</span>
          </button>
        </div>
      </header>

      {/* Slide-out Mobile Drawer */}
      {drawerOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <nav
            aria-label="Mobile navigation"
            className="fixed top-14 right-0 bottom-0 z-40 w-72 bg-background border-l border-black p-5 flex flex-col justify-between overflow-y-auto lg:hidden"
          >
            <div className="space-y-4">
              <h3 className="font-mono text-[10px] uppercase font-bold text-muted-foreground border-b border-black pb-2">
                Categories
              </h3>
              <ul className="space-y-1.5 font-mono text-sm font-bold uppercase">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className="min-h-[44px] flex items-center hover:bg-accent px-3 border border-transparent hover:border-black transition-all"
                    >
                      {item.fullLabel}
                    </Link>
                  </li>
                ))}
                <li className="pt-2 border-t border-black/15">
                  <Link
                    href="/tools"
                    onClick={() => setDrawerOpen(false)}
                    className="min-h-[44px] flex items-center hover:bg-accent px-3 border border-transparent hover:border-black transition-all"
                  >
                    All Tools Directory
                  </Link>
                </li>
                <li>
                  <Link
                    href="/guides"
                    onClick={() => setDrawerOpen(false)}
                    className="min-h-[44px] flex items-center hover:bg-accent px-3 border border-transparent hover:border-black transition-all"
                  >
                    Guides
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </>
      )}

      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </>
  );
}
