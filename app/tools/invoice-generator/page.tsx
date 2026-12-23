import type { Metadata } from "next";
import Link from "next/link";
import InvoiceGeneratorTool from "@/components/tools/invoice-generator";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Invoice Generator";
const toolUrl = "/tools/invoice-generator";
const displayDescription =
  "Create professional US Letter & A4 PDF invoices with configurable Sales Tax, VAT, or GST rates and international currencies (USD, GBP, EUR, CAD, AUD, INR) locally.";

export const metadata: Metadata = {
  title: "Free Invoice Generator Online (US Letter & A4 PDF) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "invoice generator",
    "free invoice maker pdf",
    "us invoice generator",
    "vat invoice generator",
    "client-side invoice maker",
  ],
  alternates: { canonical: `https://toolsatzero.com${toolUrl}` },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Invoice Generator Online | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Invoice Generator | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "Can I use Sales Tax, VAT, or no tax instead of GST?",
    answer:
      "Yes. Choose Sales Tax, VAT, GST, generic Tax, or No Tax and enter your custom rate percentage.",
  },
  {
    question: "Are my client invoices stored on ToolsAtZero servers?",
    answer:
      "No. All invoice calculations and PDF rendering happen locally inside your browser.",
  },
];

export default function InvoiceGeneratorPage() {
  return (
    <>
      <SchemaMarkup toolName={toolName} toolDescription={displayDescription} toolUrl={toolUrl} faqs={faqs} />
      <main className="min-h-screen bg-background text-foreground">
        <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
          <nav className="font-mono text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
            <Link href="/" className="hover:text-black">Home</Link>
            <span>/</span>
            <Link href="/pdf-tools" className="hover:text-black">PDF Tools</Link>
            <span>/</span>
            <span className="text-foreground">Invoice Generator</span>
          </nav>
          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Invoice Generator
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{displayDescription}</p>
          </header>
          <InvoiceGeneratorTool />
          <AeoSection
            toolName={toolName}
            whatIs="Invoice Generator creates itemized, print-ready US Letter and A4 PDF invoices with configurable tax labels and multi-currency formatting in your browser."
            howToUse={[
              "Enter your business details, client details, invoice number, and dates.",
              "Select currency, tax label (Sales Tax, VAT, GST, None), and rate.",
              "Add line items and download the print-ready PDF.",
            ]}
            whyClientSide="Client billing details, rates, and customer addresses never leave your device."
          />
          <RelatedTools currentSlug="invoice-generator" category="pdf" />
        </article>
      </main>
    </>
  );
}
