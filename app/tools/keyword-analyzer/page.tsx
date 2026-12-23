import type { Metadata } from "next";
import Link from "next/link";
import KeywordAnalyzerTool from "@/components/tools/keyword-analyzer";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Keyword Analyzer";
const toolUrl = "/tools/keyword-analyzer";
const displayDescription =
  "Analyze on-page keyword frequency, density, 2-word phrases, and placement across Title, Meta Description, and H1 tags locally in your browser.";

export const metadata: Metadata = {
  title: "Free On-Page Keyword Analyzer Online | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "keyword analyzer",
    "keyword density checker",
    "on page keyword placement",
    "seo content analyzer",
  ],
  alternates: { canonical: `https://toolsatzero.com${toolUrl}` },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free On-Page Keyword Analyzer | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Keyword Analyzer | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "Does Keyword Analyzer show Google search volume?",
    answer:
      "No. It performs real on-page keyword frequency and placement analysis on your HTML or text without inventing search volume or difficulty numbers.",
  },
  {
    question: "Can I analyze unpublished draft pages?",
    answer:
      "Yes. Paste draft HTML or copy directly to check keyword placement in Title, Meta, and H1 before publishing.",
  },
];

export default function KeywordAnalyzerPage() {
  return (
    <>
      <SchemaMarkup toolName={toolName} toolDescription={displayDescription} toolUrl={toolUrl} faqs={faqs} />
      <main className="min-h-screen bg-background text-foreground">
        <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
          <nav className="font-mono text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
            <Link href="/" className="hover:text-black">Home</Link>
            <span>/</span>
            <Link href="/web-tools" className="hover:text-black">Web Tools</Link>
            <span>/</span>
            <span className="text-foreground">Keyword Analyzer</span>
          </nav>
          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              On-Page Keyword Analyzer
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{displayDescription}</p>
          </header>
          <KeywordAnalyzerTool />
          <AeoSection
            toolName={toolName}
            whatIs="Keyword Analyzer inspects HTML or page copy to calculate keyword frequency, density percentages, 2-word phrases, and Title/Meta/H1 coverage."
            howToUse={[
              "Fetch a CORS-permitting URL or paste page HTML/text.",
              "Click Analyze Keywords to inspect top terms and placement.",
              "Export the analysis as JSON.",
            ]}
            whyClientSide="Draft content and competitor audits stay private in your browser."
          />
          <RelatedTools currentSlug="keyword-analyzer" category="web" />
        </article>
      </main>
    </>
  );
}
