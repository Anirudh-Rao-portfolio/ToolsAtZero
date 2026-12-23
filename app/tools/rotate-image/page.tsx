import type { Metadata } from "next";
import Link from "next/link";
import RotateImageTool from "@/components/tools/rotate-image";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Rotate Image";
const toolUrl = "/tools/rotate-image";
const displayDescription =
  "Rotate images 90°, 180°, or 270° and flip horizontally or vertically in batches 100% locally. Export as JPG, PNG, or WebP.";

export const metadata: Metadata = {
  title: "Free Rotate & Flip Image Online (JPG, PNG, WebP) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "rotate image",
    "flip image online",
    "rotate photo 90 degrees",
    "batch image rotator",
    "client-side image rotate",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Rotate & Flip Image Online | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Rotate & Flip Image Online | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How do I rotate an image 90 degrees without losing transparency?",
    answer:
      "Upload your PNG or WebP image, click +90° or -90°, keep the output format set to PNG or WebP, and download. Transparency is preserved automatically.",
  },
  {
    question: "Can I rotate multiple photos at once?",
    answer:
      "Yes. Upload up to 20 images together, apply rotation or flip, and download all processed files in a single ZIP archive.",
  },
];

export default function RotateImagePage() {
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
            <span className="text-foreground">Rotate Image</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Rotate & Flip Image
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <RotateImageTool />

          <AeoSection
            toolName={toolName}
            whatIs="Rotate Image turns and mirrors JPG, PNG, and WebP images in 90-degree increments locally in your browser without server uploads."
            howToUse={[
              "Upload one or multiple images.",
              "Use -90°, +90°, 180°, Flip H, or Flip V controls.",
              "Select JPG, PNG, or WebP output and download.",
            ]}
            whyClientSide="Photos stay private in your browser memory with instant canvas rendering."
          />

          <RelatedTools currentSlug="rotate-image" category="image" />
        </article>
      </main>
    </>
  );
}
