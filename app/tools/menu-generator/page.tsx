import type { Metadata } from "next";
import Link from "next/link";
import MenuGeneratorTool from "@/components/tools/menu-generator";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Menu Generator";
const toolUrl = "/tools/menu-generator";
const displayDescription =
  "Design restaurant, cafe, and digital QR menus with categories, veg/non-veg indicators, and international currencies. Export printable PDF or PNG locally.";

export const metadata: Metadata = {
  title: "Free Restaurant & Cafe Menu Generator (PDF & PNG) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "menu generator",
    "restaurant menu maker",
    "cafe menu pdf generator",
    "qr menu creator",
  ],
  alternates: { canonical: `https://toolsatzero.com${toolUrl}` },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Restaurant & Cafe Menu Generator | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Restaurant Menu Generator | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "Can I add a QR code to my restaurant menu?",
    answer:
      "Yes. Enter your online menu URL to embed a scannable QR code directly into the menu header.",
  },
  {
    question: "Which formats can I download?",
    answer:
      "Export print-ready A4 PDF or high-resolution PNG locally in your browser.",
  },
];

export default function MenuGeneratorPage() {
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
            <span className="text-foreground">Menu Generator</span>
          </nav>
          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Restaurant & Cafe Menu Generator
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{displayDescription}</p>
          </header>
          <MenuGeneratorTool />
          <AeoSection
            toolName={toolName}
            whatIs="Menu Generator builds grouped restaurant and cafe menus with dietary markers, pricing, and QR codes locally in your browser."
            howToUse={[
              "Enter your restaurant name, currency, and optional QR menu URL.",
              "Add dishes grouped by category with prices and dietary tags.",
              "Download as printable PDF or PNG.",
            ]}
            whyClientSide="Your menu items, pricing, and branding remain private on your device."
          />
          <RelatedTools currentSlug="menu-generator" category="image" />
        </article>
      </main>
    </>
  );
}
