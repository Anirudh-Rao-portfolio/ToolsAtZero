import type { Metadata } from "next";
import Link from "next/link";
import { DocumentPhotoEditor } from "@/components/document-tools/DocumentPhotoEditor";
import { DRIVING_LICENCE_PRESETS } from "@/lib/document-tools/presets/driving-licence";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Driving Licence Photo";
const toolUrl = "/tools/driving-licence-photo";
const displayDescription =
  "Resize and compress portrait photographs for Sarathi Parivahan RTO driving licence applications (10–20 KB JPEG) and ID prints locally in your browser.";

export const metadata: Metadata = {
  title: "Free Driving Licence Photo Resize (Sarathi RTO 10-20 KB) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "driving licence photo resize",
    "sarathi parivahan photo size",
    "rto driving licence photo 20kb",
    "learner licence photo size",
    "client-side dl photo resizer",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Driving Licence Photo Resize | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Driving Licence Photo Resize | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "What photo size does Sarathi Parivahan require for a Driving Licence?",
    answer:
      "Sarathi Parivahan RTO portals commonly require a JPEG portrait around 420 × 525 pixels (3.5 × 4.5 cm ratio) strictly between 10 KB and 20 KB on a plain light/white background. State RTO rules may vary.",
  },
  {
    question: "Are my driving licence photos uploaded to a server?",
    answer:
      "No. Cropping, DPI metadata, and 10–20 KB JPEG compression happen inside your browser without uploading your photo.",
  },
];

export default function DrivingLicencePhotoPage() {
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
            <span className="text-foreground">Driving Licence Photo</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Driving Licence Photo Resize
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <DocumentPhotoEditor
            presets={DRIVING_LICENCE_PRESETS}
            customPresetId="dl-custom"
            filePrefix="dl-photo"
            uploadLabel="Upload portrait for Driving Licence"
            uploadHint="Supports JPG, PNG, WebP. Includes Sarathi Parivahan 10–20 KB preset."
          />

          <AeoSection
            toolName={toolName}
            whatIs="Driving Licence Photo prepares portrait photographs to match Sarathi Parivahan RTO dimensions and strict 10–20 KB JPEG limits locally."
            howToUse={[
              "Upload your portrait photograph.",
              "Select the Sarathi Parivahan DL preset or enter custom state dimensions.",
              "Adjust the crop frame and download the compressed JPEG.",
            ]}
            whyClientSide="Personal licence portraits stay private in your browser memory."
          />

          <RelatedTools currentSlug="driving-licence-photo" category="image" />
        </article>
      </main>
    </>
  );
}
