import type { Metadata } from "next";
import Link from "next/link";
import InstagramPostGeneratorTool from "@/components/tools/instagram-post-generator";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Instagram Post Generator";
const toolUrl = "/tools/instagram-post-generator";
const displayDescription =
  "Create Instagram promotional posts in Square (1080×1080), Portrait (1080×1350), and Story (1080×1920) formats locally and export PNG or JPG.";

export const metadata: Metadata = {
  title: "Free Instagram Post Generator Online (Square, Portrait & Story) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "instagram post generator",
    "free instagram promo maker",
    "instagram story template generator",
    "product promo post maker",
  ],
  alternates: { canonical: `https://toolsatzero.com${toolUrl}` },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Instagram Post Generator Online | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Instagram Post Generator | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "What Instagram post sizes are supported?",
    answer:
      "You can switch between Square (1080×1080), Portrait (1080×1350), and Story (1080×1920) formats with live canvas preview.",
  },
  {
    question: "Are my product images and logos uploaded to a server?",
    answer:
      "No. All poster rendering and PNG/JPG exports happen directly inside your browser.",
  },
];

export default function InstagramPostGeneratorPage() {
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
            <span className="text-foreground">Instagram Post Generator</span>
          </nav>
          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Instagram Post Generator
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{displayDescription}</p>
          </header>
          <InstagramPostGeneratorTool />
          <AeoSection
            toolName={toolName}
            whatIs="Instagram Post Generator builds custom promotional graphics with product photos, pricing, discount badges, and brand logos locally in your browser."
            howToUse={[
              "Select Square, Portrait, or Story dimensions and a layout template.",
              "Upload your product photo and brand logo, then enter title and pricing.",
              "Customize colors and typography, then download PNG or JPG.",
            ]}
            whyClientSide="Brand assets and unreleased product photos stay private on your device."
          />
          <RelatedTools currentSlug="instagram-post-generator" category="image" />
        </article>
      </main>
    </>
  );
}
