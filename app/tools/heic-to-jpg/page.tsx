import type { Metadata } from "next";
import Link from "next/link";
import HeicToJpgTool from "@/components/tools/heic-to-jpg";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "HEIC to JPG";
const toolUrl = "/tools/heic-to-jpg";
const displayDescription =
  "Convert Apple iPhone HEIC and HEIF photos to standard JPG in batches 100% locally in your browser, with ZIP download support.";

export const metadata: Metadata = {
  title: "Free HEIC to JPG Converter Online (Batch & Private) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "heic to jpg",
    "convert heic to jpg",
    "iphone photo to jpg",
    "heif to jpeg",
    "batch heic converter",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free HEIC to JPG Converter Online | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free HEIC to JPG Converter | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How do I convert iPhone HEIC photos to JPG?",
    answer:
      "Drop one or more .heic or .heif photos into the upload box, choose your JPEG quality, and download individual JPGs or a single ZIP archive.",
  },
  {
    question: "Are my iPhone photos uploaded to a server?",
    answer:
      "No. HEIC decoding runs inside your browser using client-side WebAssembly/JS decoding. Your photos never leave your device.",
  },
  {
    question: "Can I convert multiple HEIC files at once?",
    answer:
      "Yes. Select multiple .heic files together and use Download All (ZIP) to save them in one archive.",
  },
];

export default function HeicToJpgPage() {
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
            <span className="text-foreground">HEIC to JPG</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              HEIC to JPG Converter
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <HeicToJpgTool />

          <AeoSection
            toolName={toolName}
            whatIs="HEIC to JPG decodes Apple High Efficiency Image Container (.heic/.heif) files into universally compatible JPEG images locally in your browser."
            howToUse={[
              "Select your desired JPEG quality level.",
              "Upload one or multiple .heic / .heif photos.",
              "Download individual JPG files or a combined ZIP file.",
            ]}
            whyClientSide="Personal camera roll photos stay private on your device with zero server upload."
          />

          <RelatedTools currentSlug="heic-to-jpg" category="image" />
        </article>
      </main>
    </>
  );
}
