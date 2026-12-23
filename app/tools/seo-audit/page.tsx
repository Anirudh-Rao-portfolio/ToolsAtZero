import type { Metadata } from "next";
import Link from "next/link";
import SeoAuditTool from "@/components/tools/seo-audit";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Free SEO Audit Tool";
const toolUrl = "/tools/seo-audit";
const displayDescription =
  "Audit page title, meta description, H1/headings, canonical, robots, viewport, image alt text, Open Graph, and JSON-LD schema locally in your browser.";

export const metadata: Metadata = {
  title: "Free On-Page SEO Audit Tool Online | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "free seo audit tool",
    "on page seo checker",
    "meta tag analyzer",
    "heading structure checker",
  ],
  alternates: { canonical: `https://toolsatzero.com${toolUrl}` },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free On-Page SEO Audit Tool | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free SEO Audit Tool | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "Why does fetching some external URLs show a CORS message?",
    answer:
      "Browsers block cross-origin JavaScript requests unless the target server sends CORS headers. You can paste any page's HTML source (Ctrl+U) to run the full on-page audit locally.",
  },
  {
    question: "Does this tool check private or localhost URLs?",
    answer:
      "No. Localhost and private IP ranges are blocked for SSRF safety.",
  },
];

export default function SeoAuditPage() {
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
            <span className="text-foreground">SEO Audit Tool</span>
          </nav>
          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Free On-Page SEO Audit Tool
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{displayDescription}</p>
          </header>
          <SeoAuditTool />
          <AeoSection
            toolName={toolName}
            whatIs="Free SEO Audit Tool inspects HTML metadata, heading structure, canonicals, image alt attributes, Open Graph tags, and JSON-LD schema locally in your browser."
            howToUse={[
              "Enter a CORS-enabled public URL or paste page HTML source.",
              "Review title, meta description, H1/headings, links, and recommendations.",
              "Export the audit as JSON.",
            ]}
            whyClientSide="Unpublished staging HTML and draft landing pages stay private in your browser."
          />
          <RelatedTools currentSlug="seo-audit" category="web" />
        </article>
      </main>
    </>
  );
}
