import type { Metadata } from "next";
import Link from "next/link";
import ConvertDpiTool from "@/components/tools/convert-dpi";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Convert DPI";
const toolUrl = "/tools/convert-dpi";
const displayDescription =
  "Read and update JPEG (JFIF) and PNG (pHYs) DPI metadata (200, 300, 600 DPI) or calculate print dimensions locally in your browser.";

export const metadata: Metadata = {
  title: "Free Image DPI Converter Online (200, 300, 600 DPI) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "convert dpi",
    "change image dpi to 300",
    "200 dpi converter",
    "print size calculator",
    "jfif dpi metadata",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Image DPI Converter Online | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Image DPI Converter Online | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "Does changing DPI metadata improve image sharpness?",
    answer:
      "No. Updating DPI metadata tells printers and upload validators how many pixels per inch to use, without adding optical detail. Only pixel resampling changes the pixel count.",
  },
  {
    question: "Why do government portals reject 72 DPI images?",
    answer:
      "Many portals inspect the binary JFIF APP0 or PNG pHYs header for 200 or 300 DPI. This tool writes the exact DPI value directly into those binary headers.",
  },
];

export default function ConvertDpiPage() {
  return (
    <>
      <SchemaMarkup
        toolName={toolName}
        toolDescription={displayDescription}
        toolUrl={toolUrl}
        faqs={faqs}
      />
      <main className="min-h-screen bg-background text-foreground">
        <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
          <nav className="font-mono text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
            <Link href="/" className="hover:text-black">Home</Link>
            <span>/</span>
            <Link href="/image-tools" className="hover:text-black">Image Tools</Link>
            <span>/</span>
            <span className="text-foreground">Convert DPI</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Convert Image DPI
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <ConvertDpiTool />

          <AeoSection
            toolName={toolName}
            whatIs="Convert DPI inspects embedded image DPI tags, calculates physical print dimensions, and writes 72–2400 DPI metadata into JPEG and PNG files locally."
            howToUse={[
              "Upload a JPG or PNG image to see its pixel size and current DPI.",
              "Select DPI Metadata Only (preserves pixels) or Resample Pixels.",
              "Pick a target DPI (e.g. 200, 300, 600) and download.",
            ]}
            whyClientSide="Binary header patching happens directly in browser memory without uploading photos."
          />

          <RelatedTools currentSlug="convert-dpi" category="image" />
        </article>
      </main>
    </>
  );
}
