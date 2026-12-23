import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckSquare, ShieldCheck, FileCheck2 } from "lucide-react";

const hubUrl = "/tools/pan-card-document-tools";
const title = "PAN Card Document Tools Hub | Photo, Signature & Merger | ToolsAtZero";
const description =
  "Prepare PAN card photographs, handwritten signatures, and merged supporting documents locally in your browser with Protean (NSDL) and UTIITSL presets.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "pan card document tools",
    "pan card photo signature resize",
    "nsdl protean pan document prep",
    "utiitsl pan photo signature tools",
    "aadhaar front back merger",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${hubUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title,
    description,
    url: `https://toolsatzero.com${hubUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title,
    description,
  },
};

const hubTools = [
  {
    name: "PAN Card Photo Resize",
    href: "/tools/pan-card-photo-resize",
    badge: "Photo",
    desc: "Crop, resize, inject 200/300 DPI metadata, and compress portraits for Protean (2.5×3.5 cm, ≤50 KB) or UTIITSL (213×213 px, <30 KB).",
    formats: "JPG, JPEG, PNG → JPEG",
  },
  {
    name: "Signature Resize",
    href: "/tools/signature-resize",
    badge: "Signature",
    desc: "Auto-trim whitespace around handwritten signatures, preserve proportions, enhance ink contrast, and resize to portal KB limits.",
    formats: "JPG, PNG → JPEG / Transparent PNG",
  },
  {
    name: "Image Merger",
    href: "/tools/image-merger",
    badge: "Documents",
    desc: "Combine front and back ID scans or multiple proof pages vertically, horizontally, or in a grid, and export as JPG, PNG, WebP, or PDF.",
    formats: "JPG, PNG, WebP → Image / A4 PDF",
  },
];

const relatedTools = [
  { name: "Passport Size Photo Maker", href: "/tools/passport-size-photo" },
  { name: "Image Resizer", href: "/tools/image-resizer" },
  { name: "Image Compressor", href: "/tools/image-compressor" },
  { name: "Image to PDF", href: "/tools/image-to-pdf" },
  { name: "Merge PDF", href: "/tools/merge-pdf" },
  { name: "PNG to JPG", href: "/tools/png-to-jpg" },
];

const faqs = [
  {
    question: "Are my PAN photos and signatures uploaded to a server?",
    answer:
      "No. All document processing runs locally inside your browser using HTML5 Canvas and client-side PDF generation. No files are uploaded or stored.",
  },
  {
    question: "Does ToolsAtZero guarantee PAN application approval?",
    answer:
      "No. ToolsAtZero is an independent client-side utility and is not affiliated with Protean (NSDL), UTIITSL, the Income Tax Department, or the Government of India. Always verify your final files against the active portal's guidelines.",
  },
  {
    question: "Which tool should I use to combine front and back Aadhaar pages?",
    answer:
      "Use the Image Merger tool to place front and back scans side-by-side or vertically and export as a single JPEG or A4 PDF.",
  },
];

export default function PanCardDocumentToolsHubPage() {
  const schemas = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: title,
        description,
        url: `https://toolsatzero.com${hubUrl}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://toolsatzero.com" },
          { "@type": "ListItem", position: 2, name: "Image Tools", item: "https://toolsatzero.com/image-tools" },
          { "@type": "ListItem", position: 3, name: "PAN Card Document Tools", item: `https://toolsatzero.com${hubUrl}` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
      />

      <main className="min-h-screen bg-background text-foreground py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <nav className="font-mono text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
            <Link href="/" className="hover:text-black">Home</Link>
            <span>/</span>
            <Link href="/image-tools" className="hover:text-black">Image Tools</Link>
            <span>/</span>
            <span className="text-foreground">PAN Card Document Tools</span>
          </nav>

          {/* Hero */}
          <header className="space-y-4 border-b border-black pb-8">
            <span className="inline-block border border-black bg-accent px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase">
              Local Browser Document Prep
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl font-bold uppercase tracking-tight">
              PAN Card Document Tools
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
              {description}
            </p>
            <div className="flex items-center gap-2 border border-black bg-secondary/50 px-3 py-2 font-mono text-xs w-fit">
              <ShieldCheck size={15} className="text-green-700 shrink-0" />
              <span>Your documents are processed locally in your browser. They are not uploaded to our servers.</span>
            </div>
          </header>

          {/* Available Tools */}
          <section className="space-y-4">
            <h2 className="font-editorial text-2xl font-bold uppercase tracking-tight">
              Available Tools
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {hubTools.map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="editorial-card border border-black p-5 flex flex-col justify-between gap-4 hover:bg-accent transition-colors"
                >
                  <div className="space-y-2">
                    <span className="inline-block border border-black bg-secondary px-2 py-0.5 font-mono text-[10px] font-bold uppercase">
                      {tool.badge}
                    </span>
                    <h3 className="font-editorial text-xl font-bold uppercase">
                      {tool.name}
                    </h3>
                    <p className="font-mono text-xs text-muted-foreground leading-relaxed">
                      {tool.desc}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-black/15 flex items-center justify-between font-mono text-[11px] font-bold">
                    <span className="text-muted-foreground">{tool.formats}</span>
                    <span className="inline-flex items-center gap-1 uppercase">
                      Open <ArrowRight size={13} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Step-by-step Workflow & Checklist */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-black bg-background p-5 space-y-3">
              <h2 className="font-editorial text-xl font-bold uppercase flex items-center gap-2">
                <FileCheck2 size={18} /> Application Prep Workflow
              </h2>
              <ol className="space-y-2 font-mono text-xs text-muted-foreground list-decimal list-inside">
                <li><strong className="text-foreground">Prepare your photograph:</strong> Crop and resize using Protean (NSDL) or UTIITSL presets.</li>
                <li><strong className="text-foreground">Resize your signature:</strong> Auto-trim empty margins and meet the KB limit.</li>
                <li><strong className="text-foreground">Merge supporting scans:</strong> Combine front/back ID pages into one image or PDF if required.</li>
                <li><strong className="text-foreground">Verify & download:</strong> Confirm pixel dimensions, DPI, and KB size before uploading to the official portal.</li>
              </ol>
            </div>

            <div className="border border-black bg-secondary/40 p-5 space-y-3">
              <h2 className="font-editorial text-xl font-bold uppercase flex items-center gap-2">
                <CheckSquare size={18} /> Preparation Checklist
              </h2>
              <ul className="space-y-2 font-mono text-xs text-muted-foreground">
                <li>• Clear, recent color photograph on a plain light/white background.</li>
                <li>• Signature in dark black ink on plain white unruled paper.</li>
                <li>• Separate files matching your chosen portal (Protean vs UTIITSL).</li>
                <li>• Supporting ID/address proof PDF or JPEG within portal size limits.</li>
              </ul>
            </div>
          </section>

          {/* Quick Answer & Key Takeaways */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 border border-black bg-accent/5 p-5 space-y-2">
              <h2 className="font-mono text-xs uppercase font-bold text-muted-foreground border-b border-black/15 pb-2">
                Quick Answer
              </h2>
              <p className="font-mono text-xs leading-relaxed text-foreground">
                PAN Card Document Tools is a browser-based preparation hub linking three utilities — Photo Resize, Signature Resize, and Image Merger — to format user-supplied portraits, handwritten signatures, and ID scans into portal-ready JPEG or PDF files without uploading documents to external servers.
              </p>
            </div>
            <div className="border border-black bg-secondary p-5 space-y-2 font-mono text-[11px]">
              <span className="font-bold block text-muted-foreground uppercase">Execution Mode</span>
              <span className="font-bold text-green-700 block">Local browser processing</span>
              <span className="font-bold block text-muted-foreground uppercase pt-2">Category</span>
              <span className="font-bold text-foreground block">DOCUMENT &amp; IMAGE PREP</span>
            </div>
          </section>

          {/* Key Takeaways, Limitations & Troubleshooting */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-black p-5 space-y-2">
              <h2 className="font-editorial text-lg font-bold uppercase">Key Takeaways</h2>
              <ul className="list-disc list-inside space-y-1.5 font-mono text-[11px] text-muted-foreground leading-relaxed">
                <li>Combines Protean (2.5×3.5 cm, ≤50 KB) and UTIITSL (213×213 px, &lt;30 KB) photo/signature presets in one workflow.</li>
                <li>Processes JPG, PNG, and WebP files locally via HTML5 Canvas without server storage.</li>
                <li>Includes Image Merger to combine front and back Aadhaar or ID scans into one JPEG or A4 PDF.</li>
              </ul>
            </div>
            <div className="border border-black p-5 space-y-2">
              <h2 className="font-editorial text-lg font-bold uppercase">Limitations</h2>
              <ul className="list-disc list-inside space-y-1.5 font-mono text-[11px] text-muted-foreground leading-relaxed">
                <li>Does not issue, submit, validate, or verify PAN applications with Protean, UTIITSL, or government portals.</li>
                <li>Individual image inputs are capped at 30 MB and 36 MP on mobile (100 MP desktop).</li>
                <li>Portal rules can change; verify final pixel/KB dimensions before uploading.</li>
              </ul>
            </div>
            <div className="border border-black p-5 space-y-2">
              <h2 className="font-editorial text-lg font-bold uppercase">Troubleshooting</h2>
              <ul className="list-disc list-inside space-y-1.5 font-mono text-[11px] text-muted-foreground leading-relaxed">
                <li>If a portal rejects file size, reduce JPEG quality slightly in Photo/Signature Resize and re-check KB output.</li>
                <li>If a signature looks faint, enable grayscale/contrast enhancement after trimming margins.</li>
                <li>If mobile memory lags on multi-page PDFs, merge 2–4 scans per batch.</li>
              </ul>
            </div>
          </section>

          {/* Disclaimer */}
          <section className="border border-black bg-secondary/30 p-4 font-mono text-xs text-muted-foreground">
            <strong className="text-foreground uppercase block mb-1">Important Notice</strong>
            ToolsAtZero is an independent browser utility and is not affiliated with NSDL, Protean eGov Technologies, UTIITSL, the Income Tax Department, or the Government of India. Using these tools does not guarantee application approval.
          </section>

          {/* Related Tools */}
          <section className="space-y-4">
            <h2 className="font-editorial text-xl font-bold uppercase">
              Related Tools
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {relatedTools.map((t) => (
                <Link
                  key={t.href}
                  href={t.href}
                  className="border border-black p-3 font-mono text-xs font-bold hover:bg-accent transition-colors flex items-center justify-between"
                >
                  <span>{t.name}</span>
                  <ArrowRight size={13} />
                </Link>
              ))}
            </div>
          </section>

          {/* FAQs */}
          <section className="space-y-4 border-t border-black pt-8">
            <h2 className="font-editorial text-2xl font-bold uppercase">FAQs</h2>
            <div className="space-y-3">
              {faqs.map((f) => (
                <div key={f.question} className="border border-black p-4 space-y-1.5">
                  <h3 className="font-mono text-xs font-bold uppercase">{f.question}</h3>
                  <p className="font-mono text-xs text-muted-foreground leading-relaxed">{f.answer}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
