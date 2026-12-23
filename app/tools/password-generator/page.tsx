import type { Metadata } from "next";
import Link from "next/link";
import PasswordGeneratorTool from "@/components/tools/password-generator";
import { SchemaMarkup } from "@/components/schema-markup";
import { AeoSection } from "@/components/aeo-section";
import { RelatedTools } from "@/components/related-tools";

const toolName = "Random Password Generator";
const toolUrl = "/tools/password-generator";
const displayDescription =
  "Generate cryptographically secure random passwords locally in your browser using crypto.getRandomValues. Customize length, symbols, and batch count.";

export const metadata: Metadata = {
  title: "Free Random Password Generator (Secure Web Crypto) | ToolsAtZero",
  description: displayDescription,
  keywords: [
    "random password generator",
    "strong password generator",
    "secure password creator",
    "crypto getrandomvalues password",
  ],
  alternates: { canonical: `https://toolsatzero.com${toolUrl}` },
  openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
    title: "Free Random Password Generator | ToolsAtZero",
    description: displayDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    siteName: "ToolsAtZero",
    type: "website",
  },
  twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
    card: "summary_large_image",
    title: "Free Random Password Generator | ToolsAtZero",
    description: displayDescription,
  },
};

const faqs = [
  {
    question: "How are these passwords generated securely?",
    answer:
      "Passwords are created locally using the browser's cryptographically secure Web Crypto API (crypto.getRandomValues) with rejection sampling to avoid modulo bias.",
  },
  {
    question: "Are generated passwords sent to any server?",
    answer:
      "No. Nothing is transmitted or stored outside your browser session.",
  },
];

export default function PasswordGeneratorPage() {
  return (
    <>
      <SchemaMarkup toolName={toolName} toolDescription={displayDescription} toolUrl={toolUrl} faqs={faqs} />
      <main className="min-h-screen bg-background text-foreground">
        <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
          <nav className="font-mono text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1.5">
            <Link href="/" className="hover:text-black">Home</Link>
            <span>/</span>
            <Link href="/developer-tools" className="hover:text-black">Developer Tools</Link>
            <span>/</span>
            <span className="text-foreground">Random Password Generator</span>
          </nav>
          <header className="space-y-4">
            <h1 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-tight">
              Random Password Generator
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">{displayDescription}</p>
          </header>
          <PasswordGeneratorTool />
          <AeoSection
            toolName={toolName}
            whatIs="Random Password Generator uses crypto.getRandomValues in your browser to create high-entropy passwords without server communication."
            howToUse={[
              "Choose password length (8–64) and character sets.",
              "Optionally exclude ambiguous characters or generate up to 10 passwords.",
              "Click Copy next to any generated password.",
            ]}
            whyClientSide="Passwords must never travel over the network to a generator server."
          />
          <RelatedTools currentSlug="password-generator" category="developer" />
        </article>
      </main>
    </>
  );
}
