import type { Metadata } from "next";
import { getHubBySlug } from "@/modules/content/best";
import HubLanding from "@/components/hub-landing";
import { notFound } from "next/navigation";

const hubSlug = "best-free-productivity-tools";

export function generateMetadata(): Metadata {
  const config = getHubBySlug(hubSlug);
  if (!config) return {};
  
  return {
    title: config.seoTitle,
    description: config.metaDescription,
    keywords: config.keywords,
    alternates: {
      canonical: `https://toolsatzero.com/${hubSlug}`,
    },
    openGraph: {
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
      title: config.seoTitle,
      description: config.metaDescription,
      url: `https://toolsatzero.com/${hubSlug}`,
      siteName: "ToolsAtZero",
      type: "website",
    },
    twitter: {
    images: ["https://toolsatzero.com/og-image.png"],
      card: "summary_large_image",
      title: config.seoTitle,
      description: config.metaDescription,
    },
  };
}

export default function BestFreeProductivityToolsPage() {
  const config = getHubBySlug(hubSlug);
  if (!config) notFound();

  const schemas = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `https://toolsatzero.com/${hubSlug}/#webpage`,
        "url": `https://toolsatzero.com/${hubSlug}`,
        "name": config.seoTitle,
        "description": config.metaDescription,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `https://toolsatzero.com/${hubSlug}/#breadcrumb`,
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
            "name": config.title,
            "item": `https://toolsatzero.com/${hubSlug}`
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
      <HubLanding config={config} />
    </>
  );
}
export const dynamic = "force-static";
