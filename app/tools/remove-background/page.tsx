import type { Metadata } from "next";
import Link from "next/link";
import RemoveBackgroundTool from "@/components/tools/remove-background";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Remove Background";
const toolUrl = "/tools/remove-background";
const displayDescription =
  "Remove image backgrounds locally in your browser using WebGPU/WASM segmentation and export transparent PNG or white-background JPG.";

export const metadata: Metadata = {
  title: "Free Remove Background Online (Transparent PNG & White BG) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "remove background",
    "background remover free",
    "transparent png maker",
    "white background photo",
    "client-side background removal",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Remove Background Online | 100% Private | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Remove Background Online | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How does background removal work without uploading my photo?",
    answer:
      "The tool runs subject segmentation locally in your browser via WebGPU or WebAssembly (with a local plain-backdrop fallback if offline), so your image never leaves your device.",
  },
  {
    question: "Can I replace the background with white or light blue?",
    answer:
      "Yes. Choose Transparent for a PNG cutout, or pick White, Light Blue, or any custom hex color for a clean JPEG.",
  },
];

export default function RemoveBackgroundPage() {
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
            <span className="text-foreground">Remove Background</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Remove Background
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <RemoveBackgroundTool />

          <AeoSection
            toolName={toolName}
            whatIs="Remove Background isolates foreground subjects from photos inside your browser and outputs transparent PNG or solid-color JPEG images."
            howToUse={[
              "Upload a JPG, PNG, or WebP photograph.",
              "Wait for local browser segmentation to generate the mask.",
              "Select Transparent or a custom background color and download.",
            ]}
            whyClientSide="Portraits and product photos stay private in your browser without third-party cloud APIs."
          />

          <RelatedTools currentSlug="remove-background" category="image" />
        </article>
      </main>
    </>
  );
}
