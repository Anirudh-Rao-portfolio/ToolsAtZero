import type { Metadata } from "next";
import Link from "next/link";
import { Camera, Check, ArrowRight } from "lucide-react";
import { getAllConverters } from "@/lib/converters/registry";
import { DECODER_PLUGINS } from "@/components/converter/plugins/registry";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";

const displayDescription = "Batch convert Sony, Canon, Nikon, Adobe, Fujifilm and other RAW camera files directly inside your browser. No uploads. No servers. 100% local processing.";

export const metadata: Metadata = {
  alternates: { canonical: "https://toolsatzero.com/tools/image-tools/raw" },
  title: "Free RAW Image Converters | Sony, Canon, Nikon, Adobe | ToolsAtZero",
  description: displayDescription,
  keywords: ["raw image converter", "arw converter", "cr2 converter", "nef converter", "dng converter", "local raw converter", "ToolsAtZero"],
};

const faqs = [
  {
    question: "How do these RAW converters run without a server?",
    answer: "Our engine uses client-side Web Workers and browser createImageBitmap APIs to parse embedded high-resolution JPEG previews directly out of RAW headers in memory. No bytes ever leave your device."
  },
  {
    question: "Are my high-resolution photos safe?",
    answer: "Yes, 100%. The entire pipeline runs locally in your browser's sandboxed thread. There are no backend database uploads or network storage steps."
  },
  {
    question: "What output formats are supported?",
    answer: "You can convert your RAW images to optimized WebP, JPG, or PNG files, adjusting quality targets and stripping EXIF headers."
  }
];

export default function RawConvertersCategoryPage() {
  const activeManifests = getAllConverters();
  
  // Find soon decoders from the registry (the ones not registered in manifests but present in registry)
  const allRegistryPlugins = Object.values(DECODER_PLUGINS).filter(p => p.category === "raw");
  const soonRegistryPlugins = allRegistryPlugins.filter(p => p.status === "soon");

  // Collection JSON-LD schemas
  const schemas = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://toolsatzero.com/tools/image-tools/raw/#webpage",
        "url": "https://toolsatzero.com/tools/image-tools/raw",
        "name": "RAW Image Converters Category | ToolsAtZero",
        "description": displayDescription,
      },
      {
        "@type": "BreadcrumbList",
        "@id": "https://toolsatzero.com/tools/image-tools/raw/#breadcrumb",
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
          }
        ]
      },
      {
        "@type": "ItemList",
        "name": "RAW Camera Converters List",
        "itemListElement": activeManifests.map((m, idx) => ({
          "@type": "ListItem",
          "position": idx + 1,
          "name": m.seo.title.split(" - ")[0],
          "url": `https://toolsatzero.com/tools/image-tools/raw/${m.slug}`
        }))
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
        toolName="RAW Image Converters Hub"
        toolDescription={displayDescription}
        toolUrl="/tools/image-tools/raw"
        faqs={faqs}
      />

      <main className="min-h-screen bg-background text-foreground py-12">
        <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Breadcrumbs */}
          <nav className="font-mono text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
            <Link href="/" className="hover:text-black transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/image-tools" className="hover:text-black transition-colors">
              Image Tools
            </Link>
            <span>/</span>
            <span className="text-foreground">RAW Converters</span>
          </nav>

          {/* Hero Header */}
          <header className="space-y-4 border-b border-black pb-8">
            <h1 className="font-editorial text-4xl sm:text-5xl md:text-6xl font-bold uppercase tracking-tight leading-none">
              RAW Image Converters
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base max-w-3xl leading-relaxed">
              Convert Sony, Canon, Nikon, Adobe, Fujifilm and other RAW camera files directly inside your browser. No uploads. No servers. 100% local processing.
            </p>
          </header>

          {/* Grid of Converters */}
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-black/10 pb-3">
              <h2 className="font-mono text-xs uppercase font-bold text-foreground flex items-center gap-1.5">
                <Camera size={14} /> <span>Available Converters</span>
              </h2>
              <span className="font-mono text-[9px] uppercase bg-green-100 text-green-800 border border-green-200 px-2 py-0.5 font-bold">100% Client-Side</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Active Converters from Manifests */}
              {activeManifests.map((m) => {
                const linkHref = `/tools/${m.slug}`;
                const formatName = m.slug.replace("-to-webp", "").toUpperCase();
                return (
                  <div key={m.slug} className="editorial-card p-5 border border-black bg-background flex flex-col justify-between shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-accent/5 transition-all">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 border border-black flex items-center justify-center bg-secondary font-mono text-xs font-bold">
                          {formatName.slice(0, 2)}
                        </div>
                        <div>
                          <h4 className="font-bold text-sm block tracking-tight">
                            {formatName} Converter
                          </h4>
                          <span className="text-[8px] font-mono text-muted-foreground uppercase">.{formatName.toLowerCase()}</span>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Batch convert {formatName} raw images to WebP, JPG, and PNG formats locally.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="text-[8px] font-mono border border-black/10 bg-secondary px-1.5 py-0.5 uppercase">Local Process</span>
                        <span className="text-[8px] font-mono border border-black/10 bg-secondary px-1.5 py-0.5 uppercase">Batch Queue</span>
                      </div>
                    </div>
                    <Link href={linkHref} className="btn-primary text-center font-mono text-[10px] uppercase font-bold py-1.5 mt-6 block">
                      Open Converter
                    </Link>
                  </div>
                );
              })}

              {/* Coming Soon Converters from Registry */}
              {soonRegistryPlugins.map((p) => (
                <div key={p.id} className="editorial-card p-5 border border-dashed border-black/30 bg-secondary/5 flex flex-col justify-between opacity-70">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 border border-dashed border-black/30 flex items-center justify-center bg-secondary/20 font-mono text-xs text-muted-foreground">
                        {p.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm block tracking-tight text-muted-foreground">
                          {p.name.replace(" RAW", "")}
                        </h4>
                        <span className="text-[8px] font-mono text-muted-foreground/60 uppercase">{p.inputExtensions.join(", ")}</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground/60 leading-relaxed">
                      Convert camera formats to WebP, JPG, or PNG in-browser.
                    </p>
                  </div>
                  <div className="border border-dashed border-black/35 text-center font-mono text-[9px] uppercase font-bold py-1.5 mt-6 text-muted-foreground bg-secondary/20 select-none">
                    Coming Soon
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Feature Comparison Table */}
          <section className="space-y-4 pt-8 border-t border-black">
            <h2 className="font-editorial text-2xl font-bold uppercase tracking-tight">
              Format Support & Capability Matrix
            </h2>
            <p className="text-xs text-muted-foreground font-mono uppercase">
              Comparison of active local raw camera converter features
            </p>

            <div className="overflow-x-auto border border-black">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="bg-secondary border-b border-black">
                    <th className="p-3 border-r border-black font-bold">Feature</th>
                    <th className="p-3 border-r border-black font-bold text-center">ARW</th>
                    <th className="p-3 border-r border-black font-bold text-center">CR2</th>
                    <th className="p-3 border-r border-black font-bold text-center">CR3</th>
                    <th className="p-3 border-r border-black font-bold text-center">NEF</th>
                    <th className="p-3 font-bold text-center">DNG</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black">
                  <tr className="border-b border-black/10">
                    <td className="p-3 border-r border-black font-bold">100% Local Sandboxing</td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                  </tr>
                  <tr className="border-b border-black/10">
                    <td className="p-3 border-r border-black font-bold">Batch Processing Queue</td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                  </tr>
                  <tr className="border-b border-black/10">
                    <td className="p-3 border-r border-black font-bold">EXIF Metadata Removal</td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                  </tr>
                  <tr>
                    <td className="p-3 border-r border-black font-bold">Custom Output Quality</td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 border-r border-black text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                    <td className="p-3 text-center text-green-700"><Check className="mx-auto w-4 h-4" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Related General Image Tools Links */}
          <AeoSection
            toolName="RAW Image Converters Hub"
            whatIs="The RAW Image Converters Hub aggregates all local browser utilities that process camera manufacturer negative formats privately."
            howToUse={[
              "Select your camera brand's converter from the grid.",
              "Drag-and-drop raw files directly into the client-side workspace.",
              "Set conversion compression goals and compile to optimized WebP, JPG, or PNG files."
            ]}
            whyClientSide="Private photographs contain embedded EXIF GPS tags and metadata. Processing them client-side in browser RAM guarantees third parties never scrape your private media assets."
          />
        </article>
      </main>
    </>
  );
}
export const dynamic = "force-static";
