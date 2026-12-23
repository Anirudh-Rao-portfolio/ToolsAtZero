import type { Metadata } from "next";
import Link from "next/link";
import { DocumentPhotoEditor } from "@/components/document-tools/DocumentPhotoEditor";
import { PASSPORT_PHOTO_PRESETS } from "@/lib/document-tools/presets/passport-photo";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Passport Photo Maker";
const toolUrl = "/tools/passport-photo-maker";
const displayDescription =
  "Create US 2×2 inch (600×600 px) and international 35×45 mm passport photos plus printable Letter/A4 sheets locally in your browser.";

export const metadata: Metadata = {
  title: "Free Passport Photo Maker Online (2×2 US & 35×45 mm) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "passport photo maker",
    "us passport photo 2x2",
    "passport photo print sheet",
    "2x2 inch passport photo online",
    "35x45 mm passport photo",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Passport Photo Maker Online (US 2×2 & A4/Letter) | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Passport Photo Maker Online | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "What are the US Department of State digital passport photo dimensions?",
    answer:
      "Official US passport and visa online uploads require a square 2 × 2 inch aspect ratio (minimum 600 × 600 px at 300 DPI), JPEG format, plain white or off-white background, and file size at or under 240 KB.",
  },
  {
    question: "Can I print multiple 2×2 passport photos on US Letter or 4×6 paper?",
    answer:
      "Yes. Use the Printable Sheet Generator below the preview to arrange multiple copies on US Letter, 4×6 photo paper, or A4 and download as PDF or JPG.",
  },
  {
    question: "Does the face guide guarantee biometric approval?",
    answer:
      "No. The dashed oval is visual framing guidance only. Always verify lighting, neutral expression, and current official guidelines on travel.state.gov or your target portal.",
  },
];

export default function PassportPhotoMakerPage() {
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
            <span className="text-foreground">Passport Photo Maker</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Passport Photo Maker
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <DocumentPhotoEditor
            presets={PASSPORT_PHOTO_PRESETS}
            customPresetId="passport-photo-custom"
            filePrefix="passport-photo"
            uploadLabel="Upload portrait for passport or visa photo"
            uploadHint="Supports JPG, PNG, WebP. Includes US 2×2 in (travel.state.gov) & 35×45 mm presets."
            enablePrintSheet
          />

          <AeoSection
            toolName={toolName}
            whatIs="Passport Photo Maker crops, resizes, embeds 300 DPI metadata, compresses to KB limits, and generates US Letter, A4, or 4×6 printable passport photo sheets locally."
            howToUse={[
              "Upload a clear front-facing portrait photo.",
              "Choose the US Passport & Visa (2 × 2 in) or 35 × 45 mm preset.",
              "Position your head using the adjustable framing guide.",
              "Download the single photo or generate a multi-copy PDF/JPG print sheet.",
            ]}
            whyClientSide="Personal ID portraits stay private in browser memory without ever touching external servers."
          />

          <RelatedTools currentSlug="passport-photo-maker" category="image" />
        </article>
      </main>
    </>
  );
}
