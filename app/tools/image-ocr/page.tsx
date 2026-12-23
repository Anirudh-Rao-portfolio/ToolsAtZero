import type { Metadata } from "next";
import Link from "next/link";
import ImageOcrTool from "@/components/tools/image-ocr";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Image OCR (Image to Text)";
const toolUrl = "/tools/image-ocr";
const displayDescription =
  "Extract editable text from JPG, PNG, and WebP images locally in your browser using Tesseract.js OCR. Export as TXT or DOCX with multi-language support.";

export const metadata: Metadata = {
  title: "Free Image OCR Online (Extract Text to TXT & DOCX) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "image ocr",
    "image to text",
    "extract text from image",
    "jpg to text online",
    "client-side ocr",
  ],
  alternates: { canonical: `https://toolsatzero.com${toolUrl}` },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Image OCR Online | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Image OCR Online | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How do I extract text from an image without uploading it?",
    answer:
      "Upload one or more JPG, PNG, or WebP images, select the language, and click Extract Text. Tesseract.js runs OCR directly in your browser.",
  },
  {
    question: "Can I export the extracted text to Word (.docx)?",
    answer:
      "Yes. You can copy the text, download a .txt file, or export an editable .docx document.",
  },
];

export default function ImageOcrPage() {
  return (
    <>
      <SchemaMarkup toolName={toolName} toolDescription={displayDescription} toolUrl={toolUrl} faqs={faqs} />
      <main className="min-h-screen bg-background text-foreground">
        <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
          <nav className="font-mono text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
            <Link href="/" className="hover:text-black">Home</Link>
            <span>/</span>
            <Link href="/image-tools" className="hover:text-black">Image Tools</Link>
            <span>/</span>
            <span className="text-foreground">Image OCR</span>
          </nav>
          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Image OCR (Image to Text)
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{displayDescription}</p>
          </header>
          <ImageOcrTool />
          <AeoSection
            toolName={toolName}
            whatIs="Image OCR converts printed text inside JPG, PNG, and WebP images into editable text, TXT, and DOCX files locally."
            howToUse={[
              "Upload one or more images containing text.",
              "Select the document language and click Extract Text.",
              "Review, edit, copy, or download as TXT or DOCX.",
            ]}
            whyClientSide="Screenshots, receipts, and scanned documents stay private in browser memory."
          />
          <RelatedTools currentSlug="image-ocr" category="image" />
        </article>
      </main>
    </>
  );
}
