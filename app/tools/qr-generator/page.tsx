import type { Metadata } from "next";
import Link from "next/link";
import QrGeneratorTool from "@/components/tools/qr-generator";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "QR Code Generator";
const toolUrl = "/tools/qr-generator";
const displayDescription =
  "Generate custom QR codes for URLs, WiFi, vCard contacts, email, phone, and SMS with custom colors and logo overlays. Export PNG, SVG, or JPG locally.";

export const metadata: Metadata = {
  title: "Free QR Code Generator Online (PNG, SVG, Logo & WiFi) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "qr code generator",
    "free qr code maker",
    "wifi qr code generator",
    "vcard qr code",
    "svg qr code generator",
  ],
  alternates: { canonical: `https://toolsatzero.com${toolUrl}` },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free QR Code Generator Online | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free QR Code Generator Online | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How do I create a QR code for a website or WiFi network?",
    answer:
      "Select URL or WiFi, enter your link or network credentials, customize foreground/background colors or add a center logo, and download as PNG, SVG, or JPG.",
  },
  {
    question: "Do these QR codes expire?",
    answer:
      "No. ToolsAtZero generates static QR codes directly encoding your URL, vCard, or WiFi payload, so they never expire and require no tracking server.",
  },
];

export default function QrGeneratorPage() {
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
            <span className="text-foreground">QR Code Generator</span>
          </nav>
          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              QR Code Generator
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{displayDescription}</p>
          </header>
          <QrGeneratorTool />
          <AeoSection
            toolName={toolName}
            whatIs="QR Code Generator creates static, scannable QR codes for URLs, WiFi logins, vCards, email, phone, and SMS locally in your browser."
            howToUse={[
              "Choose a QR type (URL, Text, Email, Phone, SMS, WiFi, or vCard).",
              "Customize colors, error correction level, or upload an optional center logo.",
              "Download crisp PNG, vector SVG, or JPG.",
            ]}
            whyClientSide="WiFi passwords, contact details, and private links stay inside your browser without server logging."
          />
          <RelatedTools currentSlug="qr-generator" category="web" />
        </article>
      </main>
    </>
  );
}
