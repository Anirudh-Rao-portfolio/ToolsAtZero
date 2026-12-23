import type { Metadata } from "next";
import Link from "next/link";
import EbookConverterTool from "@/components/tools/ebook-converter";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Universal eBook Converter";
const toolUrl = "/tools/ebook-converter";
const displayDescription =
  "Convert DRM-free EPUB, MOBI, AZW, AZW3, FB2, CBZ, and PDF eBooks directly in your browser. Supports MOBI to EPUB, EPUB to MOBI, CBZ to PDF, and more.";

export const metadata: Metadata = {
  title: "Free Universal eBook Converter Online (EPUB, MOBI, AZW3, FB2, CBZ, PDF) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "ebook converter",
    "free ebook converter online",
    "epub converter",
    "mobi to epub converter",
    "epub to mobi converter",
    "azw to epub converter",
    "azw3 converter",
    "fb2 converter",
    "cbz to pdf converter",
  ],
  alternates: { canonical: `https://toolsatzero.com${toolUrl}` },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Universal eBook Converter Online | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Universal eBook Converter | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How do I convert MOBI to EPUB?",
    answer:
      "Upload your DRM-free .mobi file, select EPUB as the output format, and click Convert. Chapters, metadata, and basic structure are extracted and packaged into a valid EPUB locally in your browser.",
  },
  {
    question: "How do I convert EPUB to MOBI?",
    answer:
      "Drop your .epub file into the converter, choose MOBI as the target format, and download the generated unencrypted PalmDOC MOBI6 file.",
  },
  {
    question: "Can AZW books be converted to EPUB?",
    answer:
      "Yes, DRM-free .azw and .azw3 (KF8) books can be converted to EPUB, PDF, FB2, or MOBI. Files protected by Kindle DRM cannot be converted.",
  },
  {
    question: "What is the difference between EPUB and MOBI?",
    answer:
      "EPUB is an open XML/XHTML ZIP standard supported by Apple Books, Kobo, modern Kindle send-to-Kindle, and most readers. MOBI is an older PalmDB binary format historically used by Amazon Kindle devices.",
  },
  {
    question: "Can I convert CBZ to PDF?",
    answer:
      "Yes. Upload your .cbz comic archive and select PDF. Pages are sorted in natural numeric order and embedded into a multi-page PDF without uploading your files.",
  },
  {
    question: "Can Kindle books protected by DRM be converted?",
    answer:
      "No. ToolsAtZero does not bypass, strip, or circumvent DRM. Encrypted Kindle or Adobe DRM files are detected and rejected.",
  },
];

const COMPATIBILITY_ROWS = [
  { input: "EPUB", outputs: "MOBI, PDF, FB2, CBZ (image books)", unsupported: "AZW3 (no MIT KF8 encoder)" },
  { input: "MOBI (DRM-free)", outputs: "EPUB, PDF, FB2", unsupported: "CBZ, AZW3" },
  { input: "AZW (DRM-free)", outputs: "EPUB, PDF, FB2, MOBI", unsupported: "CBZ, AZW3, DRM-locked files" },
  { input: "AZW3 / KF8 (DRM-free)", outputs: "EPUB, PDF, FB2, MOBI", unsupported: "CBZ, AZW3, DRM-locked files" },
  { input: "FB2", outputs: "EPUB, PDF, MOBI", unsupported: "CBZ, AZW3" },
  { input: "CBZ", outputs: "PDF, EPUB", unsupported: "MOBI, FB2, AZW3" },
  { input: "PDF", outputs: "EPUB, FB2, MOBI, CBZ", unsupported: "AZW3; scanned PDFs need CBZ or OCR" },
];

export default function EbookConverterPage() {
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
            <Link href="/pdf-tools" className="hover:text-black">PDF & Document Tools</Link>
            <span>/</span>
            <span className="text-foreground">Universal eBook Converter</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Universal eBook Converter
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <EbookConverterTool />

          {/* Compatibility Matrix Table */}
          <section className="space-y-4">
            <h2 className="font-editorial text-2xl font-bold uppercase tracking-tight">
              Conversion Compatibility Matrix
            </h2>
            <div className="border border-black overflow-x-auto font-mono text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-accent border-b border-black text-[10px] uppercase">
                    <th className="p-3">Input Format</th>
                    <th className="p-3">Supported Outputs</th>
                    <th className="p-3">Limitations / Unsupported</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/15">
                  {COMPATIBILITY_ROWS.map((row) => (
                    <tr key={row.input}>
                      <td className="p-3 font-bold">{row.input}</td>
                      <td className="p-3">{row.outputs}</td>
                      <td className="p-3 text-muted-foreground">{row.unsupported}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="font-mono text-[11px] text-muted-foreground">
              <strong>DRM Policy:</strong> Only DRM-free, legally authorized eBooks can be converted. Encrypted Kindle/Adobe DRM files are detected and rejected.
            </p>
          </section>

          <AeoSection
            toolName={toolName}
            whatIs="Universal eBook Converter is a client-side eBook conversion workspace supporting EPUB, MOBI, AZW, AZW3, FB2, CBZ, and PDF inside your browser."
            howToUse={[
              "Upload one or more DRM-free eBook files (EPUB, MOBI, AZW, AZW3, FB2, CBZ, or PDF).",
              "Choose a compatible output format from the selector.",
              "Click Convert and download your converted eBook or ZIP archive.",
            ]}
            whyClientSide="Your personal books, manuscripts, and documents stay inside browser memory without server uploads."
          />

          <RelatedTools currentSlug="ebook-converter" category="pdf" />
        </article>
      </main>
    </>
  );
}
