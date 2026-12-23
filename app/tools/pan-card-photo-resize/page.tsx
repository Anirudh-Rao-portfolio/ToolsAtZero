import type { Metadata } from "next";
import Link from "next/link";
import PanCardPhotoResizeTool from "@/components/tools/pan-card-photo-resize";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "PAN Card Photo Resize";
const toolUrl = "/tools/pan-card-photo-resize";
const displayDescription =
  "Resize and compress your photograph for Protean (NSDL) and UTIITSL PAN card applications 100% locally in your browser with DPI metadata.";

export const metadata: Metadata = {
  title: "Free PAN Card Photo Resize (NSDL & UTIITSL) | 100% Private | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "pan card photo resize",
    "nsdl pan photo size",
    "protean pan photo resize",
    "utiitsl 213x213 photo",
    "pan photo 200 dpi 50kb",
    "client-side pan photo resizer",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free PAN Card Photo Resize (NSDL & UTIITSL) | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free PAN Card Photo Resize (NSDL & UTIITSL) | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How do I resize a photo for a PAN card?",
    answer:
      "Upload your JPG or PNG photograph, select the Protean (NSDL) or UTIITSL preset, adjust the crop frame around your face, and download the output JPEG. All processing happens locally in your browser.",
  },
  {
    question: "What photo dimensions are required for Protean (NSDL) and UTIITSL?",
    answer:
      "Protean (formerly NSDL) accepts 2.5 cm × 3.5 cm at 200 DPI (under 50 KB, JPEG), while UTIITSL requires 213 × 213 pixels at 300 DPI (under 30 KB, JPEG). Always verify the active portal's instructions before uploading.",
  },
  {
    question: "How do I reduce PAN photo file size under 50 KB or 30 KB?",
    answer:
      "Selecting a preset automatically sets the target maximum file size (50 KB for Protean, 30 KB for UTIITSL) and searches JPEG quality levels to keep the image sharp while meeting the KB limit.",
  },
  {
    question: "Can I resize my PAN photo without uploading it to a server?",
    answer:
      "Yes. ToolsAtZero processes your photograph inside your browser using HTML5 Canvas and binary JPEG header injection. Your image is never uploaded or stored on any server.",
  },
];

export default function PanCardPhotoResizePage() {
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
            <Link href="/tools/pan-card-document-tools" className="hover:text-black">PAN Document Tools</Link>
            <span>/</span>
            <span className="text-foreground">PAN Card Photo Resize</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              PAN Card Photo Resize
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <PanCardPhotoResizeTool />

          <section className="border border-black bg-secondary/40 p-6 space-y-3 font-mono text-xs">
            <h2 className="font-editorial text-xl font-bold uppercase">
              Official Portal Requirements Summary
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              <strong>Protean (formerly NSDL):</strong> 2.5 cm × 3.5 cm, 200 DPI, JPEG format, max 50 KB, plain light/white background.
              <br />
              <strong>UTIITSL:</strong> 213 × 213 px, 300 DPI, JPEG format, under 30 KB, plain light/white background.
              <br />
              <em>Disclaimer: ToolsAtZero is not affiliated with Protean, UTIITSL, NSDL, or the Government of India. Using this tool does not guarantee application approval.</em>
            </p>
          </section>

          <AeoSection
            toolName={toolName}
            whatIs="PAN Card Photo Resize is a browser-based utility that crops, resizes, embeds DPI metadata, and compresses photographs to match Protean (NSDL) and UTIITSL PAN application requirements."
            howToUse={[
              "Upload your JPG, JPEG, or PNG photograph from your device.",
              "Choose the Protean (NSDL), UTIITSL, or Custom preset.",
              "Drag and zoom the crop frame using the face-framing guide.",
              "Check the output dimensions and KB size, then download the JPEG.",
            ]}
            whyClientSide="Identity photographs are sensitive personal documents. Processing locally in browser memory ensures your photo never leaves your device."
          />

          <RelatedTools currentSlug="pan-card-photo-resize" category="image" />
        </article>
      </main>
    </>
  );
}
