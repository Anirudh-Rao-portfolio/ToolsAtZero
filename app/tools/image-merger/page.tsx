import type { Metadata } from "next";
import Link from "next/link";
import ImageMergerTool from "@/components/tools/image-merger";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Image Merger";
const toolUrl = "/tools/image-merger";
const displayDescription =
  "Combine multiple images vertically, horizontally, or in a grid, and export as JPG, PNG, WebP, or multi-page A4 PDF locally in your browser.";

export const metadata: Metadata = {
  title: "Free Image Merger Online (JPG, PNG, WebP & A4 PDF) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "image merger",
    "combine images online",
    "merge aadhaar front back",
    "merge images to pdf",
    "vertical horizontal image joiner",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Image Merger Online (JPG, PNG, WebP & PDF) | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Image Merger Online | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How do I combine multiple images into one?",
    answer:
      "Upload two or more JPG, PNG, or WebP images, drag to set their order, choose Vertical, Horizontal, or Grid layout, adjust spacing, and download the combined image.",
  },
  {
    question: "Can I merge images into a PDF?",
    answer:
      "Yes. Select PDF as the export format to generate an A4, Letter, or fit-to-image PDF locally, either one image per page or arranged in a grid.",
  },
  {
    question: "How do I arrange multiple photographs on one page?",
    answer:
      "Choose Grid layout, set your preferred number of columns and spacing, and export as an image or A4 PDF sheet.",
  },
];

export default function ImageMergerPage() {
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
            <Link href="/tools/pan-card-document-tools" className="hover:text-black">PAN Document Tools</Link>
            <span>/</span>
            <span className="text-foreground">Image Merger</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Image Merger
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <ImageMergerTool />

          <AeoSection
            toolName={toolName}
            whatIs="Image Merger combines multiple photos or document scans (such as front and back ID pages) into a single image or multi-page PDF directly inside your browser."
            howToUse={[
              "Upload multiple JPG, PNG, or WebP images (up to 30 files).",
              "Drag and drop items to reorder them or scale individual images.",
              "Select Vertical, Horizontal, or Grid layout with custom spacing and padding.",
              "Choose JPG, PNG, WebP, or PDF and download your merged output.",
            ]}
            whyClientSide="ID cards, Aadhaar scans, and personal photos should never be uploaded to third-party servers. Everything runs locally in browser memory."
          />

          <RelatedTools currentSlug="image-merger" category="image" />
        </article>
      </main>
    </>
  );
}
