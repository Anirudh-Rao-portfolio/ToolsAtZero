import type { Metadata } from "next";
import Link from "next/link";
import RotatePdfTool from "@/components/tools/rotate-pdf";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Rotate PDF";
const toolUrl = "/tools/rotate-pdf";
const displayDescription =
  "Rotate individual PDF pages, selected pages, or an entire PDF clockwise or counterclockwise 100% locally in your browser.";

export const metadata: Metadata = {
  title: "Free Rotate PDF Online | Rotate Pages Permanently | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "rotate pdf",
    "rotate pdf pages",
    "rotate pdf online free",
    "fix sideways pdf",
    "client-side pdf rotator",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Rotate PDF Online | 100% Private | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Rotate PDF Online | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How do I rotate a single page in a PDF?",
    answer:
      "Upload your PDF, use the -90° or +90° buttons under any page thumbnail, or select multiple pages and rotate them together, then download the updated PDF.",
  },
  {
    question: "Does rotating a PDF reduce text or image quality?",
    answer:
      "No. Rotation updates the PDF page rotation metadata directly without re-encoding text, vector graphics, or embedded images.",
  },
  {
    question: "Are my PDF files uploaded to a server?",
    answer:
      "No. All thumbnail rendering and PDF modification happen inside your browser using local PDF.js and pdf-lib.",
  },
];

export default function RotatePdfPage() {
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
            <Link href="/pdf-tools" className="hover:text-black">PDF Tools</Link>
            <span>/</span>
            <span className="text-foreground">Rotate PDF</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Rotate PDF
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <RotatePdfTool />

          <AeoSection
            toolName={toolName}
            whatIs="Rotate PDF lets you permanently rotate individual pages, multi-selected pages, or entire PDF documents 90°, 180°, or 270° inside your browser."
            howToUse={[
              "Upload a PDF file from your device.",
              "Preview page thumbnails and rotate individual pages, selected pages, or all pages.",
              "Click Download Rotated PDF to save the updated document.",
            ]}
            whyClientSide="Contracts, tax forms, and scanned IDs stay private in your browser without ever touching external servers."
          />

          <RelatedTools currentSlug="rotate-pdf" category="pdf" />
        </article>
      </main>
    </>
  );
}
