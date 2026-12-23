import type { Metadata } from "next";
import Link from "next/link";
import PassportSizePhotoTool from "@/components/tools/passport-size-photo";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Passport Size Photo Maker";
const toolUrl = "/tools/passport-size-photo";
const displayDescription =
  "Create passport-style photographs (35×45 mm, 2×2 in) and printable A4/4×6 multi-copy sheets locally in your browser as JPEG or PDF.";

export const metadata: Metadata = {
  title: "Free Passport Size Photo Maker & A4 Print Sheet | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "passport size photo maker",
    "35x45 mm photo maker",
    "passport photo a4 sheet pdf",
    "2x2 inch visa photo",
    "client-side passport photo",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Passport Size Photo Maker & A4 Print Sheet | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Passport Size Photo Maker | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How do I make a passport-size photo online?",
    answer:
      "Upload your portrait photo, pick a size preset such as 35 × 45 mm or 2 × 2 inches, position your face inside the crop frame, and download the single photo or a printable A4 sheet.",
  },
  {
    question: "What is the difference between passport-style and visa photographs?",
    answer:
      "Dimensions and background rules vary by country and department. Indian passport-style prints commonly use 35 × 45 mm, while US visa applications commonly request 2 × 2 inches (600 × 600 px). Always verify the exact portal guidelines.",
  },
  {
    question: "Can I print multiple passport photos on one A4 sheet?",
    answer:
      "Yes. Use the Printable Sheet Generator below the preview to select A4, Letter, or 4×6 paper, choose the number of copies and spacing, and download a print-ready PDF or JPG.",
  },
];

export default function PassportSizePhotoPage() {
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
            <span className="text-foreground">Passport Size Photo Maker</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Passport Size Photo Maker
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <PassportSizePhotoTool />

          <AeoSection
            toolName={toolName}
            whatIs="Passport Size Photo Maker crops and sizes portrait photos to common passport and visa dimensions and generates multi-copy A4, Letter, or 4×6 printable sheets locally."
            howToUse={[
              "Upload your portrait photograph (JPG or PNG).",
              "Choose a passport-style or visa-style preset, or set custom dimensions.",
              "Align your face with the adjustable framing guide.",
              "Download the single photo or generate a multi-copy PDF/JPG print sheet.",
            ]}
            whyClientSide="Passport and visa portraits contain personal biometric features. Client-side processing ensures your photos never leave your device."
          />

          <RelatedTools currentSlug="passport-size-photo" category="image" />
        </article>
      </main>
    </>
  );
}
