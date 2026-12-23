import { tools } from "@/lib/tools";
import { categoriesConfig } from "@/modules/categories/category.config";
import { hubsConfig } from "@/modules/content/best";
import { guidesConfig } from "@/modules/content/guides";

export interface SearchIndexItem {
  title: string;
  subtitle: string;
  slug: string;
  href: string;
  category: string;
  type: "tool" | "category" | "hub" | "guide";
  keywords: string[];
  description: string;
}

const TASK_SYNONYMS: { phrases: string[]; slugs: string[] }[] = [
  { phrases: ["make image smaller", "reduce image size", "shrink photo", "compress photo"], slugs: ["image-compressor", "image-resizer"] },
  { phrases: ["reduce pdf size", "shrink pdf", "make pdf smaller"], slugs: ["compress-pdf"] },
  { phrases: ["change jpg to png", "convert jpg to png"], slugs: ["jpg-to-png"] },
  { phrases: ["change png to jpg", "convert png to jpg"], slugs: ["png-to-jpg"] },
  { phrases: ["count words", "character count", "word count"], slugs: ["word-counter"] },
  { phrases: ["format json", "pretty json", "validate json"], slugs: ["json-formatter"] },
  { phrases: ["convert kindle", "mobi to epub", "epub to mobi", "ebook"], slugs: ["ebook-converter"] },
  { phrases: ["remove bg", "transparent background", "cutout"], slugs: ["remove-background"] },
  { phrases: ["extract text from image", "scan text", "ocr"], slugs: ["image-ocr", "pdf-to-word"] },
  { phrases: ["combine pdf", "join pdf"], slugs: ["merge-pdf"] },
  { phrases: ["passport photo", "2x2 photo", "visa photo"], slugs: ["passport-photo-maker", "passport-size-photo"] },
  { phrases: ["pan photo", "pan card"], slugs: ["pan-card-photo-resize", "pan-card-document-tools"] },
  { phrases: ["aadhaar merge", "front and back"], slugs: ["merge-images-aadhaar", "image-merger"] },
  { phrases: ["create invoice", "bill maker"], slugs: ["invoice-generator"] },
  { phrases: ["strong password", "random password"], slugs: ["password-generator"] },
  { phrases: ["make qr", "wifi qr"], slugs: ["qr-generator"] },
];

export function searchToolsAndContent(
  rawQuery: string,
  index: SearchIndexItem[]
): SearchIndexItem[] {
  const q = rawQuery.toLowerCase().trim();
  if (!q) return index;

  const terms = q.split(/\s+/);
  const synonymSlugs = new Set<string>();
  for (const rule of TASK_SYNONYMS) {
    if (rule.phrases.some((p) => p.includes(q) || q.includes(p))) {
      rule.slugs.forEach((s) => synonymSlugs.add(s));
    }
  }

  const scored: { item: SearchIndexItem; score: number }[] = [];

  for (const item of index) {
    const titleLower = item.title.toLowerCase();
    const slugLower = item.slug.toLowerCase();
    const descLower = item.description.toLowerCase();
    const catLower = item.category.toLowerCase();

    let score = 0;
    if (titleLower === q || slugLower === q) score += 100;
    else if (titleLower.startsWith(q)) score += 70;
    else if (titleLower.includes(q)) score += 50;

    if (synonymSlugs.has(item.slug)) score += 60;

    const allTermsMatch = terms.every(
      (t) =>
        titleLower.includes(t) ||
        slugLower.includes(t) ||
        descLower.includes(t) ||
        catLower.includes(t) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(t))
    );

    if (allTermsMatch) score += 20;
    if (item.type === "tool") score += 5;

    if (score > 5) {
      scored.push({ item, score });
    }
  }

  return scored.sort((a, b) => b.score - a.score).map((s) => s.item);
}

export function getSearchIndex(): SearchIndexItem[] {
  const index: SearchIndexItem[] = [];

  tools.forEach((t) => {
    if (t.isReady) {
      index.push({
        title: t.name,
        subtitle: `Free ${t.category} Tool`,
        slug: t.slug,
        href: t.href || `/tools/${t.slug}`,
        category: t.category,
        type: "tool",
        keywords: t.keywords || [],
        description: t.description,
      });
    }
  });

  categoriesConfig.forEach((c) => {
    index.push({
      title: `${c.title} Category`,
      subtitle: "Tool Suite Landing Page",
      slug: c.slug,
      href: `/${c.slug}`,
      category: c.categoryKey,
      type: "category",
      keywords: c.keywords || [],
      description: c.description,
    });
  });

  hubsConfig.forEach((h) => {
    index.push({
      title: h.title,
      subtitle: "SEO Topical Authority Hub",
      slug: h.slug,
      href: `/${h.slug}`,
      category: "hub",
      type: "hub",
      keywords: h.keywords || [],
      description: h.introduction,
    });
  });

  guidesConfig.forEach((g) => {
    index.push({
      title: g.title,
      subtitle: `${g.meta.readingTimeMinutes} min Guide`,
      slug: g.slug,
      href: `/guides/${g.slug}`,
      category: "guide",
      type: "guide",
      keywords: g.keywords || [],
      description: g.description,
    });
  });

  return index;
}
