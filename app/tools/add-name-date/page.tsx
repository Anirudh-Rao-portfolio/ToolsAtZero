import type { Metadata } from "next";
import Link from "next/link";
import AddNameDateTool from "@/components/tools/add-name-date";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Add Name & Date to Photo";
const toolUrl = "/tools/add-name-date";
const displayDescription =
  "Add your name and photo date onto passport or exam application photographs with custom font, strip background, and drag-to-position controls locally.";

export const metadata: Metadata = {
  title: "Free Add Name & Date on Photo Online (Exam & Form) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "add name and date to photo",
    "photo with name and date",
    "exam form photo name date",
    "ssc photo name date",
    "client-side photo text",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Add Name & Date on Photo Online | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Add Name & Date on Photo | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How do I add my name and date to a passport photo?",
    answer:
      "Upload your photo, type your name and photo date, enable the white background strip if required by your form, drag to adjust position, and download as JPG or PNG.",
  },
  {
    question: "Are my photos uploaded to a server?",
    answer:
      "No. Text rendering happens locally in your browser using HTML5 Canvas.",
  },
];

export default function AddNameDatePage() {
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
            <span className="text-foreground">Add Name & Date</span>
          </nav>

          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Add Name & Date to Photo
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          <AddNameDateTool />

          <AeoSection
            toolName={toolName}
            whatIs="Add Name & Date overlays clean name and date captions onto application photos with optional white strip backgrounds and touch/mouse drag positioning."
            howToUse={[
              "Upload your JPG, PNG, or WebP photograph.",
              "Enter your Name and Date text and customize font, color, or background strip.",
              "Drag on the preview to position the text and download JPG or PNG.",
            ]}
            whyClientSide="Application portraits stay private on your device without leaving your browser."
          />

          <RelatedTools currentSlug="add-name-date" category="image" />
        </article>
      </main>
    </>
  );
}
