import type { Metadata } from "next";
import Link from "next/link";
import PriceListMakerTool from "@/components/tools/price-list-maker";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Price List Maker";
const toolUrl = "/tools/price-list-maker";
const displayDescription =
  "Create clean, branded price lists with international currencies (USD, GBP, EUR, CAD, AUD, INR), discount pricing, and export to PNG or PDF locally.";

export const metadata: Metadata = {
  title: "Free Price List Maker Online (PDF & PNG) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "price list maker",
    "rate card generator",
    "service price sheet pdf",
    "product price list creator",
  ],
  alternates: { canonical: `https://toolsatzero.com${toolUrl}` },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Price List Maker Online | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Price List Maker Online | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "Which currencies does Price List Maker support?",
    answer:
      "USD, GBP, EUR, CAD, AUD, INR, SGD, and NZD are supported with proper currency symbols.",
  },
  {
    question: "Can I export my price list as a printable PDF?",
    answer:
      "Yes. Export directly as a high-resolution PNG or A4 PDF in your browser.",
  },
];

export default function PriceListMakerPage() {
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
            <span className="text-foreground">Price List Maker</span>
          </nav>
          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Price List Maker
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{displayDescription}</p>
          </header>
          <PriceListMakerTool />
          <AeoSection
            toolName={toolName}
            whatIs="Price List Maker turns editable product and service tables into branded PNG and PDF rate cards locally in your browser."
            howToUse={[
              "Enter your business name, upload a logo, and select your currency.",
              "Add or edit items, categories, prices, and offer prices.",
              "Export as PNG or A4 PDF.",
            ]}
            whyClientSide="Internal pricing sheets and wholesale rates stay private on your device."
          />
          <RelatedTools currentSlug="price-list-maker" category="image" />
        </article>
      </main>
    </>
  );
}
