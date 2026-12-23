import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Cpu, Globe, AlertTriangle, Smartphone } from "lucide-react";
import { CANONICAL_PRIVACY_STATEMENT } from "@/lib/privacy/processing-modes";

export const metadata: Metadata = {
  title: "About ToolsAtZero — Browser-Based Online Utilities",
  description:
    "Learn what ToolsAtZero is, how browser-based processing works, our privacy architecture, supported devices, and how to report tool issues.",
  alternates: { canonical: "https://toolsatzero.com/about" },
  openGraph: {
    title: "About ToolsAtZero — Browser-Based Online Utilities",
    description:
      "Browser-based utilities for PDFs, images, text, calculators, and developer workflows. Local processing wherever supported.",
    url: "https://toolsatzero.com/about",
    siteName: "ToolsAtZero",
    type: "website",
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About ToolsAtZero — Browser-Based Online Utilities",
    description:
      "Browser-based utilities for PDFs, images, text, calculators, and developer workflows.",
    images: ["https://toolsatzero.com/og-image.png"],
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background text-foreground py-8 space-y-10">
      <header className="space-y-3 border-b-2 border-black pb-6">
        <span className="inline-block border border-black bg-accent px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase">
          About Platform
        </span>
        <h1 className="font-editorial text-3xl sm:text-5xl font-black uppercase tracking-tight">
          About ToolsAtZero
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed">
          ToolsAtZero is a free web-based collection of everyday utilities for PDFs, images, documents, text, calculators, and developer workflows. {CANONICAL_PRIVACY_STATEMENT}
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-black p-5 bg-background space-y-2">
          <h2 className="font-editorial text-xl font-bold uppercase">Why It Exists & Who It Serves</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Common file tasks — compressing a PDF, resizing a photo, converting an eBook, or formatting JSON — often force users through sign-up walls or server uploads. ToolsAtZero exists to provide fast, zero-account utilities for students, job applicants, small businesses, and developers directly in the browser.
          </p>
        </div>

        <div className="border border-black p-5 bg-background space-y-2">
          <h2 className="font-editorial text-xl font-bold uppercase flex items-center gap-2">
            <Smartphone size={18} /> Supported Devices
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Every tool and category page is designed for mobile touchscreens as well as desktop browsers (Chrome, Safari, Edge, Firefox) with responsive layouts and browser memory safeguards.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-editorial text-2xl font-bold uppercase border-b border-black pb-2">
          How Browser-Based Processing & Privacy Work
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-black p-4 bg-secondary/30 space-y-2">
            <div className="font-mono text-xs font-bold uppercase flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-green-700" /> Local Browser Processing
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Core PDF, image, eBook, calculator, text, and developer tools run locally in your browser memory via JavaScript, Canvas, Web Workers, and WebAssembly without uploading your files to ToolsAtZero servers.
            </p>
          </div>
          <div className="border border-black p-4 bg-secondary/30 space-y-2">
            <div className="font-mono text-xs font-bold uppercase flex items-center gap-1.5">
              <Cpu size={14} /> Optional Model / Language Downloads
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Optional OCR and AI background removal features download model weights or Tesseract language data to your browser on first use. Your documents remain in local browser memory.
            </p>
          </div>
          <div className="border border-black p-4 bg-secondary/30 space-y-2">
            <div className="font-mono text-xs font-bold uppercase flex items-center gap-1.5">
              <Globe size={14} /> Optional URL Fetches
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              On-page SEO and keyword analyzer tools fetch only the public webpage URL you explicitly submit (subject to target-site CORS rules), or analyze pasted HTML locally.
            </p>
          </div>
        </div>
      </section>

      <section className="border border-black p-5 bg-background space-y-3">
        <h2 className="font-editorial text-xl font-bold uppercase flex items-center gap-2">
          <AlertTriangle size={18} /> Processing Limitations & Independence
        </h2>
        <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1.5 leading-relaxed">
          <li>Browser memory limits apply: image tools enforce size and pixel caps (e.g., up to 30 MB and 36 MP on mobile / 100 MP on desktop) to prevent tab crashes.</li>
          <li>DRM-protected eBooks and encrypted PDFs without an authorized password cannot be converted or unlocked.</li>
          <li>ToolsAtZero is an independent utility platform and is not affiliated with any government agency or exam authority.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-editorial text-xl font-bold uppercase">Explore Tool Categories</h2>
        <div className="flex flex-wrap gap-2 font-mono text-xs">
          <Link href="/pdf-tools" className="border border-black px-3 py-2 hover:bg-accent">PDF Tools</Link>
          <Link href="/image-tools" className="border border-black px-3 py-2 hover:bg-accent">Image &amp; Document Tools</Link>
          <Link href="/developer-tools" className="border border-black px-3 py-2 hover:bg-accent">Developer Tools</Link>
          <Link href="/text-tools" className="border border-black px-3 py-2 hover:bg-accent">Text Tools</Link>
          <Link href="/calculators" className="border border-black px-3 py-2 hover:bg-accent">Calculators</Link>
          <Link href="/web-tools" className="border border-black px-3 py-2 hover:bg-accent">Web &amp; SEO Tools</Link>
          <Link href="/time-tools" className="border border-black px-3 py-2 hover:bg-accent">Time Tools</Link>
        </div>
      </section>

      <section className="border-t border-black pt-6 text-sm text-muted-foreground">
        Found a bug or formatting issue? See our{" "}
        <Link href="/contact" className="font-bold text-foreground underline">
          Contact &amp; Bug Reporting Guide
        </Link>.
      </section>
    </main>
  );
}
