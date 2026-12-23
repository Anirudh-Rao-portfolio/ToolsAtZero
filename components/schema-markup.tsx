import { tools } from "@/lib/tools";
import { getToolContentProfile } from "@/lib/content/tool-profiles";

interface SchemaMarkupProps {
  toolName: string;
  toolDescription: string;
  toolUrl: string;
  faqs: { question: string; answer: string }[];
  applicationCategory?: string;
}

function resolveSchemaCategory(toolUrl: string, explicit?: string): string {
  if (explicit) return explicit;
  const slug = toolUrl.replace(/^\/tools\//, "").replace(/\/$/, "");
  const matched = tools.find((t) => t.slug === slug);
  switch (matched?.category) {
    case "developer":
      return "DeveloperApplication";
    case "image":
      return "MultimediaApplication";
    case "pdf":
    case "office":
      return "BusinessApplication";
    case "calculator":
    case "time":
    case "web":
    default:
      return "UtilitiesApplication";
  }
}

export function SchemaMarkup({
  toolName,
  toolDescription,
  toolUrl,
  faqs,
  applicationCategory,
}: SchemaMarkupProps) {
  const slug = toolUrl.replace(/^\/tools\//, "").replace(/\/$/, "");
  const matched = tools.find((t) => t.slug === slug);
  const profile = getToolContentProfile(toolName, slug, matched?.category || "pdf");

  // Keep FAQPage schema synchronized with visible FAQs + supplemental AeoSection FAQs
  const existingQuestions = new Set(faqs.map((f) => f.question.toLowerCase()));
  const mergedFaqs = [
    ...faqs,
    ...profile.extraFaqs.filter((f) => !existingQuestions.has(f.question.toLowerCase())),
  ];

  const softwareAppSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: toolName,
    description: toolDescription,
    url: `https://toolsatzero.com${toolUrl}`,
    applicationCategory: resolveSchemaCategory(toolUrl, applicationCategory),
    operatingSystem: "Any (Web Browser)",
    publisher: {
      "@id": "https://toolsatzero.com/#organization",
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    permissions: "none",
    browserRequirements: "Requires a modern web browser with JavaScript enabled",
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: mergedFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(softwareAppSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema),
        }}
      />
    </>
  );
}
