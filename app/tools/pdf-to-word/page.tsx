import type { Metadata } from "next";
import Link from "next/link";
import PdfToWordTool from "@/components/tools/pdf-to-word";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "PDF to Word";
const toolUrl = "/tools/pdf-to-word";
const displayDescription =
  "Convert PDF documents to editable Microsoft Word (.docx) files locally in your browser with automatic scanned-PDF detection and optional OCR.";

export const metadata: Metadata = {
  title: "Free PDF to Word Converter Online (.DOCX) | 100% Private | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "pdf to word",
    "pdf to docx converter",
    "convert pdf to word free",
    "ocr pdf to word",
    "client-side pdf to word",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free PDF to Word Converter Online (.DOCX) | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free PDF to Word Converter Online | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How does PDF to Word work without uploading my file?",
    answer:
      "Text-based PDFs are parsed locally with PDF.js to extract paragraphs in page order and build a standard .docx file using the browser-side docx library. If a PDF is scanned, optional Tesseract.js OCR runs locally in your browser.",
  },
  {
    question: "What is the difference between text extraction and OCR?",
    answer:
      "Text extraction reads selectable text already stored inside digital PDFs. OCR (Optical Character Recognition) reads characters from scanned page images, which takes longer and may have minor recognition errors.",
  },
  {
    question: "Will complex PDF tables and exact layouts stay identical?",
    answer:
      "No client-side converter guarantees pixel-identical layout for complex multi-column tables or decorative graphics. This tool prioritizes clean, editable paragraphs in page order.",
  },
];

export default function PdfToWordPage() {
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
            <span className="text-foreground">PDF to Word</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              PDF to Word
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <PdfToWordTool />

          <AeoSection
            toolName={toolName}
            whatIs="PDF to Word converts digital or scanned PDFs into editable .docx Word documents directly inside your browser."
            howToUse={[
              "Upload a PDF document from your computer or phone.",
              "Enable optional local OCR if your PDF is a scanned image.",
              "Click Convert PDF to Word (.docx) and download the generated file.",
            ]}
            whyClientSide="Resumes, invoices, and legal PDFs stay private in browser memory without ever being uploaded to third-party conversion servers."
          />

          <RelatedTools currentSlug="pdf-to-word" category="pdf" />
        </article>
      </main>
    </>
  );
}
