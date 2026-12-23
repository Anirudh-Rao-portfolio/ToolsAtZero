import Link from "next/link";
import { tools } from "@/lib/tools";
import { ArrowRight, ShieldCheck, Cpu, Globe, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { HomeSearchTrigger } from "@/components/home/HomeSearchTrigger";

export const metadata: Metadata = {
  title: "Free Online Tools for PDF, Images, Text & More | ToolsAtZero",
  description:
    "Discover free online tools for PDF, images, text, developers and everyday tasks. Process files locally in your browser with supported tools. No unnecessary uploads.",
  alternates: {
    canonical: "https://toolsatzero.com",
  },
  openGraph: {
    title: "Free Online Tools for PDF, Images, Text & More | ToolsAtZero",
    description:
      "Discover free online tools for PDF, images, text, developers and everyday tasks. Process files locally in your browser with supported tools. No unnecessary uploads.",
    url: "https://toolsatzero.com",
    siteName: "ToolsAtZero",
    locale: "en_US",
    type: "website",
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Online Tools for PDF, Images, Text & More | ToolsAtZero",
    description:
      "Discover free online tools for PDF, images, text, developers and everyday tasks. Process files locally in your browser with supported tools.",
    images: ["https://toolsatzero.com/og-image.png"],
  },
};

const CATEGORY_STRIP = [
  { label: "PDF", href: "/pdf-tools" },
  { label: "Image", href: "/image-tools" },
  { label: "Developer", href: "/developer-tools" },
  { label: "Text", href: "/text-tools" },
  { label: "Calculators", href: "/calculators" },
  { label: "Web", href: "/web-tools" },
  { label: "Time", href: "/time-tools" },
  { label: "All Tools", href: "/tools" },
];

const ESSENTIAL_SLUGS = [
  "compress-pdf",
  "image-compressor",
  "pdf-to-word",
  "qr-generator",
  "word-counter",
  "json-formatter",
  "passport-photo-maker",
  "ebook-converter",
];

const HOME_FAQS = [
  {
    question: "What is ToolsAtZero?",
    answer:
      "ToolsAtZero is a free collection of browser-based utilities for PDFs, images, text, documents, calculators, and developer tasks with no account required.",
  },
  {
    question: "Are the tools free?",
    answer:
      "Yes. All tools on ToolsAtZero are free to use without subscriptions or paywalls.",
  },
  {
    question: "Do tools upload files to a server?",
    answer:
      "Core PDF, image, document, calculator, and developer tools process files locally in your browser memory without uploading them. Optional features such as AI background segmentation or OCR download model/language files to your browser on first use, and URL SEO/keyword fetches request only the URL you submit.",
  },
  {
    question: "Can I use ToolsAtZero on my phone?",
    answer:
      "Yes. Every tool and category page is designed for mobile touchscreens as well as desktop browsers.",
  },
  {
    question: "Which file types are supported?",
    answer:
      "Supported formats include PDF, DOCX, XLSX, JPG, PNG, WebP, HEIC, SVG, RAW camera files (ARW, CR2, CR3, NEF, DNG), and eBooks (EPUB, MOBI, AZW, AZW3, FB2, CBZ).",
  },
  {
    question: "Do I need an account?",
    answer:
      "No. You can open any tool and download your results immediately without signing up.",
  },
];

export default function HomePage() {
  const activeTools = tools.filter((t) => t.isReady);
  const essentials = ESSENTIAL_SLUGS.map((slug) =>
    activeTools.find((t) => t.slug === slug)
  ).filter((t): t is NonNullable<typeof t> => Boolean(t));

  const collections = [
    {
      id: "pdf",
      title: "PDF Tools",
      href: "/pdf-tools",
      list: activeTools.filter((t) => t.category === "pdf"),
    },
    {
      id: "image",
      title: "Image & Document Tools",
      href: "/image-tools",
      list: activeTools.filter((t) => t.category === "image" && !t.slug.endsWith("-to-webp")),
    },
    {
      id: "developer",
      title: "Developer Tools",
      href: "/developer-tools",
      list: activeTools.filter((t) => t.category === "developer"),
    },
    {
      id: "office",
      title: "Text & Office Tools",
      href: "/text-tools",
      list: activeTools.filter((t) => t.category === "office"),
    },
    {
      id: "calculators",
      title: "Calculators",
      href: "/calculators",
      list: activeTools.filter((t) => t.category === "calculator"),
    },
    {
      id: "web",
      title: "Web & SEO Tools",
      href: "/web-tools",
      list: activeTools.filter((t) => t.category === "web"),
    },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <main className="min-h-screen bg-background text-foreground pb-16 space-y-10 md:space-y-14">
        {/* SECTION 1: Touch-Friendly Category Strip (Mobile/Tablet only) */}
        <nav
          aria-label="Category shortcuts"
          className="lg:hidden border-b border-black bg-secondary/40 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2 overflow-x-auto"
        >
          <div className="flex items-center gap-2 min-w-max">
            {CATEGORY_STRIP.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                className="min-h-[44px] px-3.5 border border-black bg-background hover:bg-accent font-mono text-xs font-bold uppercase inline-flex items-center transition-colors whitespace-nowrap"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </nav>

        {/* SECTION 2: Compact Mobile-First Hero + Prominent Search */}
        <section className="space-y-5">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 border border-black bg-accent px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase">
              <ShieldCheck size={12} /> No Unnecessary Cloud Uploads
            </span>
            <h1 className="font-editorial text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-tight leading-[1.05]">
              Free Online Tools. Less Work.
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Everyday online utilities for PDFs, images, documents, text, and developer workflows. Simple to use, with local browser processing where supported.
            </p>
          </div>

          <HomeSearchTrigger />
        </section>

        {/* SECTION 3: Everyday Essentials (6-8 Tools Immediately Discoverable) */}
        <section aria-labelledby="essentials-heading" className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-black pb-2">
            <h2 id="essentials-heading" className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-tight">
              Everyday Essentials
            </h2>
            <Link href="/tools" className="font-mono text-xs font-bold uppercase hover:underline">
              All {activeTools.length} Tools →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-black bg-background">
            {essentials.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.slug}
                  href={tool.href}
                  className="editorial-card border-r border-b border-black p-3.5 sm:p-5 flex sm:flex-col items-center sm:items-start justify-between gap-3 group"
                >
                  <div className="flex sm:flex-col items-center sm:items-start gap-3 min-w-0">
                    <div className="w-9 h-9 border border-black bg-secondary flex items-center justify-center shrink-0">
                      <Icon size={18} strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-bold text-sm block truncate group-hover:underline">
                        {tool.name}
                      </span>
                      <p className="text-xs text-muted-foreground line-clamp-1 sm:line-clamp-2 mt-0.5">
                        {tool.tagline}
                      </p>
                    </div>
                  </div>
                  <ArrowRight size={15} className="shrink-0 text-muted-foreground sm:hidden" />
                </Link>
              );
            })}
          </div>
        </section>

        {/* SECTION 4: Curated Category Collections (Compact Rows on Mobile, Grid on Desktop) */}
        <section id="tools" className="space-y-10">
          {collections.map((col) => (
            <div key={col.id} id={col.id} className="space-y-3">
              <div className="flex items-center justify-between border-b border-black pb-2 gap-2">
                <h2 className="font-editorial text-xl sm:text-2xl font-bold uppercase tracking-tight">
                  {col.title}
                </h2>
                <Link
                  href={col.href}
                  className="min-h-[44px] inline-flex items-center font-mono text-xs font-bold uppercase hover:underline shrink-0"
                >
                  View all ({col.list.length}) →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-black bg-background">
                {col.list.slice(0, 6).map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.slug}
                      href={tool.href}
                      className="editorial-card border-r border-b border-black px-3.5 py-3 min-h-[56px] flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon size={17} strokeWidth={1.75} className="shrink-0 text-foreground" />
                        <div className="min-w-0">
                          <span className="font-bold text-sm block truncate group-hover:underline">
                            {tool.name}
                          </span>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {tool.tagline}
                          </p>
                        </div>
                      </div>
                      <ArrowRight size={14} className="shrink-0 text-muted-foreground" />
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {/* SECTION 5: Honest Privacy & Processing Architecture */}
        <section className="border border-black bg-secondary/40 p-5 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-tight">
              Your Files. Your Browser. Your Control.
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground font-mono">
              Transparent processing model — how each tool category handles your data.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
            <div className="border border-black bg-background p-4 space-y-2">
              <div className="flex items-center gap-2 font-bold uppercase">
                <Cpu size={15} /> Local Browser Processing
              </div>
              <p className="text-muted-foreground leading-relaxed">
                PDF tools, image resizers/compressors, document photo makers, calculators, text/dev utilities, password generator, and eBook converter run locally in browser memory. Files are not uploaded to our servers.
              </p>
            </div>
            <div className="border border-black bg-background p-4 space-y-2">
              <div className="flex items-center gap-2 font-bold uppercase">
                <Sparkles size={15} /> Optional Model / Lang Downloads
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Remove Background and optional OCR in PDF-to-Word / Image OCR download model or language weights to your browser cache on first run, then run inference locally.
              </p>
            </div>
            <div className="border border-black bg-background p-4 space-y-2">
              <div className="flex items-center gap-2 font-bold uppercase">
                <Globe size={15} /> Optional Browser URL Fetch
              </div>
              <p className="text-muted-foreground leading-relaxed">
                SEO Audit and Keyword Analyzer parse pasted HTML locally, or attempt a direct browser fetch only for the public URL you enter (subject to target CORS).
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 6: Homepage FAQs (Matches FAQPage JSON-LD) */}
        <section aria-labelledby="faq-heading" className="space-y-4">
          <h2 id="faq-heading" className="font-editorial text-2xl sm:text-3xl font-bold uppercase tracking-tight">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {HOME_FAQS.map((f) => (
              <div key={f.question} className="border border-black bg-background p-4 space-y-1.5">
                <h3 className="font-mono text-xs font-bold uppercase">{f.question}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
