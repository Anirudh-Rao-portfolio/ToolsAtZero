import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, ArrowRight } from "lucide-react";
import { calculatorRegistry, calculatorList } from "@/modules/calculators/calculator.config";
import { generateToolMetadata } from "@/lib/tools-engine/seo";
import CalculatorShell from "@/components/calculator/CalculatorShell";
import SEOSection from "@/components/calculator/SEOSection";
import { AeoSection } from "@/components/aeo-section";
import { getConverterBySlug, getAllConverters } from "@/lib/converters/registry";
import ConverterPage from "@/components/converter/core/ConverterPage";
import { SchemaMarkup } from "@/components/schema-markup";
import { RelatedTools } from "@/components/related-tools";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const calcParams = calculatorList.map((tool) => ({
    slug: tool.slug,
  }));
  const convParams = getAllConverters().map((c) => ({
    slug: c.slug,
  }));
  const params = [...calcParams, ...convParams];
  params.push({ slug: "[slug]" });
  return params;
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  
  // 1. Check if it's a RAW converter manifest
  const manifest = getConverterBySlug(slug);
  if (manifest) {
    return {
      title: manifest.seo.title,
      description: manifest.seo.description,
      keywords: manifest.seo.keywords,
      alternates: {
        canonical: `https://toolsatzero.com/tools/${manifest.slug}`,
      },
      openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
        title: manifest.seo.title,
        description: manifest.seo.description,
        url: `https://toolsatzero.com/tools/${manifest.slug}`,
        siteName: "ToolsAtZero",
        type: "website",
      },
      twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
        card: "summary_large_image",
        title: manifest.seo.title,
        description: manifest.seo.description,
      },
    };
  }

  // 2. Check if it's a calculator
  const tool = calculatorRegistry[slug];
  if (tool) return generateToolMetadata(tool);

  return {};
}

export default async function UnifiedToolPage({ params }: PageProps) {
  const { slug } = await params;

  // 1. Render RAW Converter if matched
  const manifest = getConverterBySlug(slug);
  if (manifest) {
    const relatedManifests = getAllConverters().filter(m => m.slug !== manifest.slug);
    const schemas = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebApplication",
          "@id": `https://toolsatzero.com/tools/${manifest.slug}/#webapp`,
          "url": `https://toolsatzero.com/tools/${manifest.slug}`,
          "name": manifest.seo.title,
          "description": manifest.seo.description,
          "applicationCategory": "MultimediaApplication",
          "operatingSystem": "All",
          "browserRequirements": "Requires WebAssembly, OffscreenCanvas, HTML5",
          "permissions": "None",
          "offers": {
            "@type": "Offer",
            "price": "0.00",
            "priceCurrency": "USD"
          }
        },
        {
          "@type": "BreadcrumbList",
          "@id": `https://toolsatzero.com/tools/${manifest.slug}/#breadcrumb`,
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Home",
              "item": "https://toolsatzero.com"
            },
            {
              "@type": "ListItem",
              "position": 2,
              "name": "Image Tools",
              "item": "https://toolsatzero.com/image-tools"
            },
            {
              "@type": "ListItem",
              "position": 3,
              "name": "RAW Converters",
              "item": "https://toolsatzero.com/tools/image-tools/raw"
            },
            {
              "@type": "ListItem",
              "position": 4,
              "name": manifest.seo.title.split(" - ")[0],
              "item": `https://toolsatzero.com/tools/${manifest.slug}`
            }
          ]
        }
      ]
    };

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
        />
        <SchemaMarkup
          toolName={manifest.seo.title.split(" - ")[0]}
          toolDescription={manifest.seo.description}
          toolUrl={`/tools/${manifest.slug}`}
          faqs={manifest.seo.faq}
        />

        <main className="min-h-screen bg-background text-foreground py-12">
          <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Breadcrumb */}
            <nav className="font-mono text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
              <Link href="/" className="hover:text-black transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link href="/image-tools" className="hover:text-black transition-colors">
                Image Tools
              </Link>
              <span>/</span>
              <Link href="/tools/image-tools/raw" className="hover:text-black transition-colors">
                RAW
              </Link>
              <span>/</span>
              <span className="text-foreground truncate">{manifest.slug.replace("-to-webp", "").toUpperCase()}</span>
            </nav>

            {/* Page Hero Header */}
            <header className="space-y-4">
              <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight leading-none">
                Free Batch {manifest.slug.replace("-to-webp", "").toUpperCase()} Converter
              </h1>
              <p className="text-muted-foreground text-sm sm:text-base max-w-3xl leading-relaxed">
                {manifest.seo.description}
              </p>
            </header>

            {/* Core Converter Workspace Component */}
            <ConverterPage config={manifest} />

            {/* Comprehensive SEO & AEO Content Blocks */}
            <section className="pt-16 border-t border-black space-y-12">
              {/* Quick Answer & Key Takeaways */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 border border-black bg-accent/5 p-5 space-y-2">
                  <h2 className="font-mono text-xs uppercase font-bold text-muted-foreground border-b border-black/15 pb-2">
                    Quick Answer
                  </h2>
                  <p className="font-mono text-xs leading-relaxed text-foreground">
                    {manifest.seo.description} Upload {manifest.slug.replace("-to-webp", "").toUpperCase()} camera files from your device and export WebP, JPG, or PNG images locally in your browser without server uploads.
                  </p>
                </div>
                <div className="border border-black bg-secondary p-5 space-y-2 font-mono text-[11px]">
                  <span className="font-bold block text-muted-foreground uppercase">Execution Mode</span>
                  <span className="font-bold text-green-700 block">Local browser processing</span>
                  <span className="font-bold block text-muted-foreground uppercase pt-2">Target Format</span>
                  <span className="font-bold text-foreground block">WebP / JPG / PNG</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="border border-black p-5 space-y-2">
                  <h3 className="font-editorial text-lg font-bold uppercase">Key Takeaways</h3>
                  <ul className="list-disc list-inside space-y-1.5 font-mono text-[11px] text-muted-foreground leading-relaxed">
                    <li>Decodes {manifest.slug.replace("-to-webp", "").toUpperCase()} files locally in browser Web Workers and OffscreenCanvas.</li>
                    <li>Exports web-ready WebP, JPG, or PNG copies without uploading camera originals.</li>
                    <li>Supports batch conversion with ZIP archive download for multiple files.</li>
                  </ul>
                </div>
                <div className="border border-black p-5 space-y-2">
                  <h3 className="font-editorial text-lg font-bold uppercase">Limitations &amp; Constraints</h3>
                  <ul className="list-disc list-inside space-y-1.5 font-mono text-[11px] text-muted-foreground leading-relaxed">
                    <li>Camera RAW variants (compressed vs uncompressed) vary by body; newer camera models may not be supported by every browser decoder.</li>
                    <li>Large RAW batches consume significant browser RAM, especially on mobile devices.</li>
                    <li>Full EXIF/MakerNote metadata preservation is not guaranteed across canvas WebP/JPG/PNG re-encoding.</li>
                  </ul>
                </div>
              </div>
              
              {/* Overview & Why Client-Side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <h3 className="font-editorial text-xl font-bold uppercase tracking-tight border-b border-black/15 pb-2">
                    Format Overview
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {manifest.seo.overview}
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="font-editorial text-xl font-bold uppercase tracking-tight border-b border-black/15 pb-2">
                    Why Use ToolsAtZero?
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {manifest.seo.whyUse}
                  </p>
                </div>
              </div>

              {/* How It Works & Supported Cameras */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <h3 className="font-editorial text-xl font-bold uppercase tracking-tight border-b border-black/15 pb-2">
                    How The Local Extraction Engine Works
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {manifest.seo.howItWorks}
                  </p>
                </div>

                <div className="space-y-3 font-mono text-[10px]">
                  <h3 className="font-editorial text-xl font-bold uppercase tracking-tight border-b border-black/15 pb-2 font-sans normal-case">
                    Supported Cameras & Models
                  </h3>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    {manifest.seo.supportedCameras.map((camera, i) => (
                      <li key={i}>{camera}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Step-by-Step How To Convert */}
              <div className="space-y-4 border border-black p-6 bg-secondary/5">
                <h3 className="font-editorial text-xl font-bold uppercase tracking-tight border-b border-black pb-2">
                  How to Batch Convert RAW Files Local
                </h3>
                <ol className="list-decimal list-inside space-y-3 font-mono text-[10px] text-muted-foreground">
                  {manifest.seo.howTo.map((step, i) => (
                    <li key={i} className="leading-relaxed">{step}</li>
                  ))}
                </ol>
              </div>

              {/* Troubleshooting & Browser Compatibility */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <h3 className="font-editorial text-xl font-bold uppercase tracking-tight border-b border-black/15 pb-2">
                    Troubleshooting Tips
                  </h3>
                  <ul className="list-disc list-inside space-y-2 font-mono text-[10px] text-muted-foreground">
                    {manifest.seo.troubleshooting.map((tip, i) => (
                      <li key={i} className="leading-relaxed">{tip}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="font-editorial text-xl font-bold uppercase tracking-tight border-b border-black/15 pb-2">
                    Browser Sandboxing & Compatibility
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    This tool leverages native browser HTML5 OffscreenCanvas, createImageBitmap, and Web Workers. It runs locally inside the browser&apos;s origin security sandbox without uploading camera originals to ToolsAtZero servers.
                  </p>
                </div>
              </div>

              {/* Expandable FAQ Accordion */}
              <div className="space-y-6 pt-6 border-t border-black/15">
                <h3 className="font-editorial text-xl font-bold uppercase tracking-tight">
                  Frequently Asked Questions (FAQ)
                </h3>
                <div className="divide-y divide-black/15 border-t border-b border-black/15">
                  {manifest.seo.faq.map((item, idx) => (
                    <details key={idx} className="group py-4 font-mono text-[10px] text-muted-foreground">
                      <summary className="font-sans text-xs font-semibold text-foreground cursor-pointer list-none flex items-center justify-between">
                        <span>{item.question}</span>
                        <ChevronDown size={14} className="group-open:rotate-180 transition-transform" />
                      </summary>
                      <p className="mt-2 leading-relaxed pl-2 border-l border-black/25">
                        {item.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </div>

              {/* Dynamic Related RAW Converters Nav */}
              <div className="space-y-4 pt-6 border-t border-black/15">
                <h3 className="font-editorial text-xl font-bold uppercase tracking-tight">
                  Other Camera RAW Converters
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-[10px]">
                  {relatedManifests.map((m) => (
                    <Link
                      key={m.slug}
                      href={`/tools/${m.slug}`}
                      className="border border-black p-3 bg-secondary/10 hover:bg-accent hover:text-black transition-all flex items-center justify-between"
                    >
                      <span>{m.slug.replace("-to-webp", "").toUpperCase()} Converter</span>
                      <ArrowRight size={11} />
                    </Link>
                  ))}
                </div>
              </div>

            </section>

            {/* General Platform Related Tools footer */}
            <RelatedTools currentSlug={manifest.slug} category="image" />
          </article>
        </main>
      </>
    );
  }

  // 2. Render Calculator if matched
  const tool = calculatorRegistry[slug];
  if (!tool) {
    notFound();
  }

  // Generate related tools links dynamically
  const relatedLinksElement = (
    <div className="editorial-panel p-6 space-y-4">
      <h4 className="font-mono text-xs uppercase font-bold text-foreground border-b border-black/10 pb-2">
        Related Calculators
      </h4>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {tool.relatedTools.map((relSlug) => {
          const relTool = calculatorRegistry[relSlug];
          if (!relTool) return null;
          return (
            <Link
              key={relSlug}
              href={`/tools/${relSlug}`}
              className="editorial-card p-3 font-mono text-[10px] uppercase font-bold text-center block"
            >
              {relTool.shortTitle} →
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Schema Injection */}
      <SEOSection config={tool} />

      <main className="min-h-screen bg-background text-foreground py-12">
        <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Breadcrumb */}
          <nav className="font-mono text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
            <Link href="/" className="hover:text-black transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/#calculators" className="hover:text-black transition-colors">
              Calculators
            </Link>
            <span>/</span>
            <span className="text-foreground">{tool.shortTitle}</span>
          </nav>

          {/* Header */}
          <header className="space-y-3">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight leading-tight">
              Free {tool.title} Online
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-3xl leading-relaxed">
              {tool.description}
            </p>
          </header>

          {/* Calculator Platform Shell */}
          <CalculatorShell slug={tool.slug} relatedLinks={relatedLinksElement} />

          <AeoSection
            toolName={tool.title}
            whatIs={tool.aeo.aiSummary}
            howToUse={tool.inputs.map(i => `Configure your target ${i.label} (defaults: ${i.defaultValue}).`)}
            whyClientSide="Calculating parameters takes place strictly inside your local browser tab. No numbers are logged."
          />
        </article>
      </main>
    </>
  );
}
