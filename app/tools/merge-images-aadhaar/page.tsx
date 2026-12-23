import type { Metadata } from "next";
import Link from "next/link";
import MergeImagesAadhaarTool from "@/components/tools/merge-images-aadhaar";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Merge Images (Aadhaar Front & Back)";
const toolUrl = "/tools/merge-images-aadhaar";
const displayDescription =
  "Combine Aadhaar front and back images onto a single JPG, PNG, or A4 PDF page 100% locally in your browser without uploading ID scans.";

export const metadata: Metadata = {
  title: "Free Merge Aadhaar Front & Back Images (JPG, PNG, A4 PDF) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "merge images aadhaar",
    "combine aadhaar front and back",
    "aadhaar front back one page pdf",
    "merge id card front back",
    "client-side aadhaar merger",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Merge Aadhaar Front & Back Images | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Merge Aadhaar Front & Back Images | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How do I combine Aadhaar front and back on one page?",
    answer:
      "Upload the front scan and back scan, choose Vertical or Horizontal layout, optionally enable A4 Print Page, and download as JPG, PNG, or PDF.",
  },
  {
    question: "Are my Aadhaar card images uploaded to any server?",
    answer:
      "No. All image compositing and PDF creation run locally in your browser memory. Nothing is uploaded or stored.",
  },
];

export default function MergeImagesAadhaarPage() {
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
            <Link href="/image-tools" className="hover:text-black">Image Tools</Link>
            <span>/</span>
            <span className="text-foreground">Merge Images (Aadhaar)</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Merge Images (Aadhaar Front & Back)
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <MergeImagesAadhaarTool />

          <AeoSection
            toolName={toolName}
            whatIs="Merge Images (Aadhaar) is a client-side document layout tool that places front and back ID card scans onto one clean image or A4 PDF page."
            howToUse={[
              "Upload the Front Side image and Back Side image.",
              "Choose Vertical or Horizontal layout and adjust margins/spacing.",
              "Download the combined JPG, PNG, or A4 PDF.",
            ]}
            whyClientSide="Aadhaar and government ID scans contain sensitive personal data. Client-side processing guarantees zero server uploads."
          />

          <RelatedTools currentSlug="merge-images-aadhaar" category="image" />
        </article>
      </main>
    </>
  );
}
