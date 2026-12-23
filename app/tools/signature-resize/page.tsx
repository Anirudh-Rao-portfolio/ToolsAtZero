import type { Metadata } from "next";
import Link from "next/link";
import SignatureResizeTool from "@/components/tools/signature-resize";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Signature Resize";
const toolUrl = "/tools/signature-resize";
const displayDescription =
  "Crop, auto-trim whitespace, convert to black-and-white or transparent PNG, and resize handwritten signatures for online applications 100% locally.";

export const metadata: Metadata = {
  title: "Free Signature Resize Online (PAN, Exam & Portal) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "signature resize",
    "pan card signature size",
    "nsdl signature resize",
    "utiitsl 600 dpi signature",
    "transparent signature png",
    "crop signature whitespace",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Signature Resize Online | 100% Private | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Signature Resize Online | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How do I resize my signature for an online application?",
    answer:
      "Upload a photo or scan of your handwritten signature, select a portal preset (such as Protean/NSDL or UTIITSL) or enter custom dimensions, adjust contrast if needed, and download the output JPEG or PNG.",
  },
  {
    question: "How do I remove white space around a signature?",
    answer:
      "Signature Resize automatically detects the bounding box of your ink strokes on upload and trims empty margins. You can also click Auto-Trim Whitespace or drag the crop frame manually.",
  },
  {
    question: "How do I make a signature image smaller?",
    answer:
      "Enter a target maximum file size in KB (for example 20 KB or 50 KB) under Advanced settings, or pick a preset with a built-in KB cap. The compression engine finds the highest JPEG quality that fits.",
  },
];

export default function SignatureResizePage() {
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
            <span className="text-foreground">Signature Resize</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Signature Resize
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <SignatureResizeTool />

          <AeoSection
            toolName={toolName}
            whatIs="Signature Resize prepares scanned or photographed handwritten signatures by trimming empty margins, preserving original stroke proportions, adjusting contrast, and resizing to portal dimensions."
            howToUse={[
              "Upload your handwritten signature image (JPG or PNG).",
              "Review the auto-trimmed crop box around your signature.",
              "Choose Original, Grayscale, or B&W tone and white or transparent background.",
              "Select a preset or custom KB target and download your signature.",
            ]}
            whyClientSide="Your handwritten signature is sensitive biometric/identity data. Processing locally ensures it never leaves your browser."
          />

          <RelatedTools currentSlug="signature-resize" category="image" />
        </article>
      </main>
    </>
  );
}
