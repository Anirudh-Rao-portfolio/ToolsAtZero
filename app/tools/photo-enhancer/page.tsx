import type { Metadata } from "next";
import Link from "next/link";
import PhotoEnhancerTool from "@/components/tools/photo-enhancer";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Photo Enhancer";
const toolUrl = "/tools/photo-enhancer";
const displayDescription =
  "Enhance photo brightness, contrast, saturation, exposure, and sharpness locally in your browser with before/after preview and JPG/PNG/WebP export.";

export const metadata: Metadata = {
  title: "Free Photo Enhancer Online (Brightness, Contrast, Sharpness) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "photo enhancer",
    "enhance photo quality online",
    "sharpen blurry photo",
    "adjust brightness contrast online",
    "client-side photo enhancer",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Photo Enhancer Online | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Photo Enhancer Online | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How does Photo Enhancer improve my image without uploading it?",
    answer:
      "All brightness, exposure, contrast, saturation, and unsharp-mask sharpening filters run locally on your device via HTML5 Canvas pixel processing.",
  },
  {
    question: "Which export formats are supported?",
    answer:
      "You can export enhanced photos as JPG, PNG, or WebP.",
  },
];

export default function PhotoEnhancerPage() {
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
            <span className="text-foreground">Photo Enhancer</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Photo Enhancer
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <PhotoEnhancerTool />

          <AeoSection
            toolName={toolName}
            whatIs="Photo Enhancer provides real-time local brightness, contrast, saturation, exposure, and sharpness controls with instant before/after comparison."
            howToUse={[
              "Upload a JPG, PNG, or WebP photo.",
              "Adjust Brightness, Contrast, Saturation, Exposure, and Sharpness sliders.",
              "Toggle Before/After to compare and download as JPG, PNG, or WebP.",
            ]}
            whyClientSide="Photos are processed directly in browser memory without ever being uploaded."
          />

          <RelatedTools currentSlug="photo-enhancer" category="image" />
        </article>
      </main>
    </>
  );
}
