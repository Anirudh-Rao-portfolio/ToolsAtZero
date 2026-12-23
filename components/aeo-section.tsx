import Link from "next/link";
import { tools } from "@/lib/tools";
import { getRelatedLinks } from "@/lib/tools-engine/seo/linking";
import { getToolContentProfile } from "@/lib/content/tool-profiles";
import { AlertCircle, ShieldAlert, Sparkles, CheckCircle, Wrench } from "lucide-react";

interface AeoSectionProps {
  toolName: string;
  whatIs: string;
  howToUse: string[];
  whyClientSide: string;
  showSupplementalFaqs?: boolean;
}

export function AeoSection({
  toolName,
  whatIs,
  howToUse,
  whyClientSide,
  showSupplementalFaqs = true,
}: AeoSectionProps) {
  const matchedTool = tools.find(
    (t) =>
      t.name.toLowerCase() === toolName.toLowerCase() ||
      toolName.toLowerCase().includes(t.name.toLowerCase()) ||
      t.name.toLowerCase().includes(toolName.toLowerCase())
  );

  const currentSlug = matchedTool?.slug || "";
  const currentCategory = matchedTool?.category || "pdf";
  const currentKeywords = matchedTool?.keywords || [];

  const profile = getToolContentProfile(toolName, currentSlug, currentCategory);
  const relatedLinks = getRelatedLinks(currentSlug, currentCategory, currentKeywords, 12);

  return (
    <section className="mt-16 pt-12 border-t border-black space-y-12">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* AEO Panel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Quick Answer */}
          <div className="md:col-span-2 border border-black bg-accent/5 p-5 space-y-3">
            <h4 className="font-mono text-xs uppercase font-bold text-muted-foreground flex items-center gap-1.5 border-b border-black/15 pb-2">
              <Sparkles size={13} className="text-yellow-600" />
              <span>Quick Answer</span>
            </h4>
            <p className="font-mono text-xs leading-relaxed text-foreground">
              {whatIs}
            </p>
          </div>

          {/* Metadata info */}
          <div className="border border-black bg-secondary p-5 space-y-3 font-mono text-[10px]">
            <div>
              <span className="font-bold block text-muted-foreground uppercase">Execution Mode</span>
              <span className="font-bold text-green-700 flex items-center gap-1 mt-0.5">
                <CheckCircle size={10} className="shrink-0" />
                <span>{profile.processingMode.label}</span>
              </span>
            </div>
            <div>
              <span className="font-bold block text-muted-foreground uppercase">Category</span>
              <span className="font-bold text-foreground uppercase">{currentCategory}</span>
            </div>
          </div>
        </div>

        {/* Introduction */}
        <article className="space-y-4">
          <h3 className="text-2xl font-editorial font-bold uppercase tracking-tight text-foreground">
            What is {toolName}?
          </h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {whatIs}
          </p>
        </article>

        {/* How it works */}
        <article className="space-y-4">
          <h3 className="text-2xl font-editorial font-bold uppercase tracking-tight text-foreground">
            Step-by-Step Instructions to Use {toolName}
          </h3>
          <ol className="list-decimal list-inside space-y-2 text-muted-foreground text-sm leading-relaxed">
            {howToUse.map((step, i) => (
              <li key={i} className="pl-1">{step}</li>
            ))}
          </ol>
        </article>

        {/* Processing Architecture */}
        <article className="space-y-4">
          <h3 className="text-2xl font-editorial font-bold uppercase tracking-tight text-foreground">
            Processing Architecture &amp; Privacy
          </h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {whyClientSide}
          </p>
        </article>

        {/* Key Takeaways & Limitations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-black/10">
          <div className="space-y-3">
            <h4 className="font-mono text-xs uppercase font-bold text-foreground flex items-center gap-1.5">
              <CheckCircle size={13} className="text-green-700" />
              <span>Key Takeaways</span>
            </h4>
            <ul className="space-y-1.5 font-mono text-[11px] text-muted-foreground list-disc list-inside leading-relaxed">
              {profile.keyTakeaways.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="font-mono text-xs uppercase font-bold text-foreground flex items-center gap-1.5">
              <AlertCircle size={13} className="text-red-700" />
              <span>Limitations &amp; Constraints</span>
            </h4>
            <ul className="space-y-1.5 font-mono text-[11px] text-muted-foreground list-disc list-inside leading-relaxed">
              {profile.limitations.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Troubleshooting */}
        <div className="border border-black bg-secondary/20 p-5 space-y-2">
          <h4 className="font-mono text-xs uppercase font-bold text-foreground flex items-center gap-1.5">
            <Wrench size={13} />
            <span>Troubleshooting Tips</span>
          </h4>
          <ul className="space-y-1.5 font-mono text-[11px] text-muted-foreground list-disc list-inside leading-relaxed">
            {profile.troubleshooting.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>

        {/* Privacy Note */}
        <div className="border border-black bg-secondary/40 p-4 flex gap-3 items-start">
          <ShieldAlert size={16} className="text-foreground shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h5 className="font-mono text-[10px] uppercase font-bold text-foreground">
              Privacy &amp; Network Behavior ({profile.processingMode.shortBadge})
            </h5>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {profile.processingMode.summary} {profile.processingMode.networkNote}
            </p>
          </div>
        </div>

        {/* Supplemental Tool FAQs (synchronized with SchemaMarkup) */}
        {showSupplementalFaqs && profile.extraFaqs.length > 0 && (
          <div className="space-y-4 pt-6 border-t border-black/15">
            <h3 className="font-editorial text-xl font-bold uppercase tracking-tight text-foreground">
              Additional Tool Details &amp; Questions
            </h3>
            <div className="space-y-3">
              {profile.extraFaqs.map((faq, idx) => (
                <details key={idx} className="border border-black bg-background p-4 group">
                  <summary className="font-mono text-xs font-bold uppercase cursor-pointer list-none flex items-center justify-between gap-2">
                    <span>{faq.question}</span>
                    <span className="text-muted-foreground shrink-0">+</span>
                  </summary>
                  <p className="mt-2.5 text-xs text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        )}

        {/* Related Tools Panel */}
        <div className="space-y-6 pt-12 border-t border-black">
          <h3 className="font-editorial text-2xl font-bold uppercase tracking-tight text-foreground">
            Related Tools &amp; Resources
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {relatedLinks.map((item) => (
              <Link
                key={item.slug}
                href={item.href}
                className="editorial-card p-3 border border-black bg-background hover:bg-accent/25 hover:text-black transition-all flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <span className="font-mono text-[10px] uppercase font-bold text-muted-foreground">
                    {item.type}
                  </span>
                  <span className="font-bold text-xs block truncate leading-tight">
                    {item.title}
                  </span>
                </div>
                <span className="font-mono text-[9px] text-muted-foreground text-right mt-4 block">
                  Open Tool →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
