import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Cpu, Sliders, Sparkles, Stamp, Eye } from "lucide-react";
import ImageWatermarkRemoverTool from "@/components/tools/image-watermark-remover";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";

const toolName = "Image Watermark Remover";
const toolUrl = "/tools/image-watermark-remover";
const displayTitle = "Image Watermark Remover Online — Private & Free | ToolsAtZero";
const displayDescription =
  "Remove small unwanted marks from images using browser-based inpainting and clone-stamp tools. Edit images locally without uploading files or using AI APIs.";

export const metadata: Metadata = {
  title: displayTitle,
  description: displayDescription,
  keywords: [
    "image watermark remover",
    "remove watermark online",
    "free watermark remover",
    "client-side inpainting",
    "clone stamp tool",
    "fast marching method inpainting",
    "navier-stokes image inpainting",
    "private image editor",
    "no upload watermark remover",
    "ToolsAtZero",
  ],
  alternates: {
    canonical: `https://toolsatzero.com${toolUrl}`,
  },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: displayTitle,
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: displayTitle,
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "Does this watermark remover use generative AI or send my photos to an external server?",
    answer:
      "No. This tool runs 100% client-side in your web browser. It uses traditional image-processing mathematics—specifically Alexandru Telea's Fast Marching Method (FMM) and Navier-Stokes Partial Differential Equation (PDE) diffusion—alongside a manual clone-stamp tool. None of your image data ever leaves your device.",
  },
  {
    question: "How does traditional inpainting work without AI?",
    answer:
      "Traditional inpainting does not invent new objects or hallucinate pixels. Instead, it reads the color gradients, level lines (isophotes), and textures immediately surrounding the selected mask, smoothly propagating them inwards to cover the watermark seamlessly.",
  },
  {
    question: "What kind of watermarks work best with this tool?",
    answer:
      "Small to medium marks, semi-transparent timestamps, corner logos, isolated dates, and unwanted blemishes located over uniform or gradient backgrounds (such as sky, sea, walls, or portraits) yield the cleanest results. For complex textures, use the built-in Clone Stamp tool to manually replicate surrounding patterns.",
  },
  {
    question: "Which image file formats are supported?",
    answer:
      "You can upload and edit PNG, JPEG/JPG, and WebP images up to 25 MB. Exporting is supported in PNG (preserving transparency) and JPEG (with customizable compression quality).",
  },
  {
    question: "Is there any limit on resolution or dimensions?",
    answer:
      "The tool supports images up to 8192×8192 pixels. Your exported image retains 100% of the original pixel dimensions without hidden downsampling.",
  },
];

export default function ImageWatermarkRemoverPage() {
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
          {/* Editorial Header */}
          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="neon-badge px-2.5 py-0.5 text-xs uppercase font-mono font-bold">
                Client-Side Engine
              </span>
              <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                Image Suite / Traditional Inpainting
              </span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Image Watermark Remover
            </h1>
            <p className="text-muted-foreground text-lg max-w-3xl leading-relaxed">
              {displayDescription}
            </p>
          </header>

          {/* Core Interactive Tool Component */}
          <ImageWatermarkRemoverTool />

          {/* Honest Technical Guide & Removal Methods */}
          <section className="editorial-panel p-6 sm:p-8 space-y-6 bg-secondary/20">
            <h2 className="font-editorial text-2xl font-bold uppercase tracking-wide">
              How the 3 Removal Methods Work
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="editorial-panel p-4 space-y-2 bg-background">
                <div className="w-8 h-8 bg-black text-[#FDFBF7] flex items-center justify-center font-mono font-bold text-xs">
                  A
                </div>
                <h3 className="font-mono text-sm font-bold uppercase">Manual Mask Selection</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Use the adjustable brush or eraser at custom zoom levels to highlight only the unwanted watermark. The mask precisely targets the pixels requiring reconstruction.
                </p>
              </div>

              <div className="editorial-panel p-4 space-y-2 bg-background">
                <div className="w-8 h-8 bg-black text-[#FDFBF7] flex items-center justify-center font-mono font-bold text-xs">
                  B
                </div>
                <h3 className="font-mono text-sm font-bold uppercase">Classical Inpainting</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Choose between Fast Marching (Telea) for sharp boundary propagation or Navier-Stokes PDE diffusion for smooth gradient transitions. Executed in background Web Workers.
                </p>
              </div>

              <div className="editorial-panel p-4 space-y-2 bg-background">
                <div className="w-8 h-8 bg-black text-[#FDFBF7] flex items-center justify-center font-mono font-bold text-xs">
                  C
                </div>
                <h3 className="font-mono text-sm font-bold uppercase">Clone Stamp Touchup</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Alt-click to anchor a source point and paint matching textures over residual artifacts. Adjustable softness allows seamless edge blending.
                </p>
              </div>
            </div>
          </section>

          {/* Honest Limitations & Best Practices */}
          <section className="editorial-panel p-6 space-y-4 bg-background">
            <h2 className="font-editorial text-xl font-bold uppercase">
              Understanding Realistic Results & Boundaries
            </h2>
            <div className="text-xs font-mono space-y-3 text-muted-foreground leading-relaxed">
              <p>
                Unlike destructive crops or fake blur overlays, our algorithms solve numerical equations to synthesize pixel values from adjacent known boundaries. Because this is a genuine non-AI mathematical reconstructor, it cannot "guess" what was behind a solid watermark covering complex high-frequency details (such as facial features or intricate typography).
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong className="text-foreground">Optimal use cases:</strong> Isolated dates, corner marks, camera timestamps, and blemishes over gradients, skies, textiles, or consistent backgrounds.</li>
                <li><strong className="text-foreground">Complex backgrounds:</strong> Combine automated inpainting with the manual Clone Stamp to sample identical textural features nearby.</li>
                <li><strong className="text-foreground">Zero quality loss on export:</strong> Output images retain original resolutions, color profiles, and PNG alpha channels without hidden compression.</li>
              </ul>
            </div>
          </section>

          {/* Related Image Suite Tools */}
          <section className="space-y-4">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Related Tools in Image Suite
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <Link
                href="/tools/image-compressor"
                className="editorial-card p-4 space-y-2 block"
              >
                <div className="card-title font-mono text-xs font-bold uppercase">Image Compressor</div>
                <p className="card-description text-xs text-muted-foreground">
                  Reduce JPEG/PNG file size locally with zero upload.
                </p>
                <div className="card-arrow text-xs font-mono font-bold flex items-center gap-1 pt-1">
                  Launch <ArrowRight className="w-3 h-3" />
                </div>
              </Link>

              <Link
                href="/tools/image-resizer"
                className="editorial-card p-4 space-y-2 block"
              >
                <div className="card-title font-mono text-xs font-bold uppercase">Image Resizer</div>
                <p className="card-description text-xs text-muted-foreground">
                  Adjust pixel height and width dimensions cleanly.
                </p>
                <div className="card-arrow text-xs font-mono font-bold flex items-center gap-1 pt-1">
                  Launch <ArrowRight className="w-3 h-3" />
                </div>
              </Link>

              <Link
                href="/tools/image-cropper"
                className="editorial-card p-4 space-y-2 block"
              >
                <div className="card-title font-mono text-xs font-bold uppercase">Image Cropper</div>
                <p className="card-description text-xs text-muted-foreground">
                  Crop photos to custom aspect ratios in-browser.
                </p>
                <div className="card-arrow text-xs font-mono font-bold flex items-center gap-1 pt-1">
                  Launch <ArrowRight className="w-3 h-3" />
                </div>
              </Link>

              <Link
                href="/tools/png-to-jpg"
                className="editorial-card p-4 space-y-2 block"
              >
                <div className="card-title font-mono text-xs font-bold uppercase">PNG to JPG</div>
                <p className="card-description text-xs text-muted-foreground">
                  Convert transparent PNG graphics to compact JPEG format.
                </p>
                <div className="card-arrow text-xs font-mono font-bold flex items-center gap-1 pt-1">
                  Launch <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            </div>
          </section>

          {/* AEO & FAQ Section */}
          <AeoSection
            toolName={toolName}
            whatIs="An in-browser utility that removes unwanted stamps, watermarks, and marks using classical mathematical inpainting (Fast Marching Method and Navier-Stokes diffusion) and clone stamping."
            howToUse={[
              "Upload a PNG, JPEG, or WebP image from your device.",
              "Use the Brush tool with adjustable size to paint a mask over the watermark.",
              "Select your preferred classical algorithm (Telea or Navier-Stokes) and inpaint radius.",
              "Click 'Remove Watermark' to reconstruct pixels locally in background Web Workers.",
              "Use the Clone Stamp tool for fine-tuning texture details if needed.",
              "Compare before and after using the split slider and export as high-resolution PNG or JPEG."
            ]}
            whyClientSide="Processing media locally in your browser guarantees total confidentiality. Your sensitive photos and documents never touch a third-party cloud server or AI training pipeline."
          />
        </article>
      </main>
    </>
  );
}
