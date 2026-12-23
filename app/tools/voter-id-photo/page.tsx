import type { Metadata } from "next";
import Link from "next/link";
import { DocumentPhotoEditor } from "@/components/document-tools/DocumentPhotoEditor";
import { VOTER_ID_PRESETS } from "@/lib/document-tools/presets/voter-id";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Voter ID Photo";
const toolUrl = "/tools/voter-id-photo";
const displayDescription =
  "Crop, resize, and compress portrait photographs for NVSP / ECI Voter ID Form 6 applications 100% locally in your browser.";

export const metadata: Metadata = {
  title: "Free Voter ID Photo Resize (NVSP / ECI Form 6) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "voter id photo resize",
    "nvsp form 6 photo size",
    "eci voter portal photo",
    "413x413 voter id photo",
    "client-side voter photo",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Voter ID Photo Resize (NVSP / ECI) | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Voter ID Photo Resize | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "What photo size is used for Voter ID Form 6 on NVSP / ECI?",
    answer:
      "Form 6 on voters.eci.gov.in commonly uses a square 1:1 JPEG (around 413 × 413 px) or passport-style portrait on a plain white/light background. Always check the active form's KB limit before uploading.",
  },
  {
    question: "Is ToolsAtZero affiliated with the Election Commission of India?",
    answer:
      "No. ToolsAtZero is an independent browser utility and does not claim ECI affiliation or approval.",
  },
];

export default function VoterIdPhotoPage() {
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
            <span className="text-foreground">Voter ID Photo</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Voter ID Photo Resize
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <DocumentPhotoEditor
            presets={VOTER_ID_PRESETS}
            customPresetId="voter-id-custom"
            filePrefix="voter-id-photo"
            uploadLabel="Upload portrait for Voter ID"
            uploadHint="Supports JPG, PNG, WebP. Includes square 413×413 & 35×45 mm presets."
          />

          <AeoSection
            toolName={toolName}
            whatIs="Voter ID Photo prepares clean square or passport-style JPEG portraits for Voter ID / Form 6 applications inside your browser."
            howToUse={[
              "Upload your portrait photograph.",
              "Select the square 413×413 or 35×45 mm preset.",
              "Position the crop frame and download the JPEG.",
            ]}
            whyClientSide="Voter ID portraits remain private on your device without server uploads."
          />

          <RelatedTools currentSlug="voter-id-photo" category="image" />
        </article>
      </main>
    </>
  );
}
