import type { Metadata } from "next";
import Link from "next/link";
import VisitingCardGeneratorTool from "@/components/tools/visiting-card-generator";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Visiting Card & Business Card Generator";
const toolUrl = "/tools/visiting-card-generator";
const displayDescription =
  "Design front and back business cards (US 3.5×2 in, UK/EU 85×55 mm, India 90×54 mm) with vCard QR codes and export PNG or print-ready PDF locally.";

export const metadata: Metadata = {
  title: "Free Visiting & Business Card Generator (Front/Back PDF & PNG) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "visiting card generator",
    "business card maker online",
    "3.5 x 2 business card pdf",
    "vcard qr business card",
  ],
  alternates: { canonical: `https://toolsatzero.com${toolUrl}` },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Visiting & Business Card Generator | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Business Card Generator | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "What business card sizes are supported?",
    answer:
      "Choose US Standard (3.5 × 2 in), UK/EU Standard (85 × 55 mm), or India Standard (90 × 54 mm) with safe-margin preview guides.",
  },
  {
    question: "Does the back side include a vCard QR code?",
    answer:
      "Yes. The back card automatically encodes your name, company, title, phone, email, and website as a scannable vCard QR code.",
  },
];

export default function VisitingCardGeneratorPage() {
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
            <span className="text-foreground">Visiting Card Generator</span>
          </nav>
          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Business & Visiting Card Generator
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{displayDescription}</p>
          </header>
          <VisitingCardGeneratorTool />
          <AeoSection
            toolName={toolName}
            whatIs="Visiting Card Generator creates double-sided business cards with international print dimensions, safe-margin guides, and vCard QR codes locally."
            howToUse={[
              "Select US, EU/UK, or India card dimensions.",
              "Enter your contact info, upload a logo, and customize colors.",
              "Download Front PNG, Back PNG, or a 2-page print PDF.",
            ]}
            whyClientSide="Contact details and branding stay private in your browser."
          />
          <RelatedTools currentSlug="visiting-card-generator" category="image" />
        </article>
      </main>
    </>
  );
}
