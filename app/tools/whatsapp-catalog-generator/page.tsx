import type { Metadata } from "next";
import Link from "next/link";
import WhatsappCatalogGeneratorTool from "@/components/tools/whatsapp-catalog-generator";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "WhatsApp Catalog Generator";
const toolUrl = "/tools/whatsapp-catalog-generator";
const displayDescription =
  "Design share-ready WhatsApp product cards and multi-product catalog grids with embedded WhatsApp QR codes. Export as PNG, JPG, or PDF locally.";

export const metadata: Metadata = {
  title: "Free WhatsApp Catalog Generator Online (PNG, JPG & PDF) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "whatsapp catalog generator",
    "whatsapp product card maker",
    "small business product catalog pdf",
    "whatsapp qr catalog",
  ],
  alternates: { canonical: `https://toolsatzero.com${toolUrl}` },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free WhatsApp Catalog Generator Online | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free WhatsApp Catalog Generator | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "Does this tool automatically publish to my WhatsApp Business account?",
    answer:
      "No. It generates share-ready PNG, JPG, and PDF catalog graphics with a scannable WhatsApp contact QR code that you can send directly in chats or status updates.",
  },
  {
    question: "Which currencies are supported?",
    answer:
      "USD, GBP, EUR, CAD, AUD, INR, SGD, and NZD are built in.",
  },
];

export default function WhatsappCatalogGeneratorPage() {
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
            <span className="text-foreground">WhatsApp Catalog Generator</span>
          </nav>
          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              WhatsApp Catalog Generator
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{displayDescription}</p>
          </header>
          <WhatsappCatalogGeneratorTool />
          <AeoSection
            toolName={toolName}
            whatIs="WhatsApp Catalog Generator creates single-product promotional cards and multi-product catalog grids with scannable WhatsApp QR codes locally in your browser."
            howToUse={[
              "Enter your business name, WhatsApp number, website, and currency.",
              "Add one or more products with images, SKUs, descriptions, and prices.",
              "Download the catalog as PNG, JPG, or A4 PDF.",
            ]}
            whyClientSide="Product pricing, supplier SKUs, and brand assets stay private on your device."
          />
          <RelatedTools currentSlug="whatsapp-catalog-generator" category="image" />
        </article>
      </main>
    </>
  );
}
