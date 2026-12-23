export interface SeoAuditReport {
  title: string;
  titleLength: number;
  metaDescription: string;
  metaDescriptionLength: number;
  canonical: string;
  robots: string;
  viewport: string;
  h1Count: number;
  h1Texts: string[];
  headings: { tag: string; text: string }[];
  totalImages: number;
  imagesMissingAlt: number;
  internalLinks: number;
  externalLinks: number;
  ogTags: Record<string, string>;
  jsonLdCount: number;
  wordCount: number;
  recommendations: string[];
}

export interface KeywordAnalysisReport {
  wordCount: number;
  topKeywords: { word: string; count: number; densityPct: number; inTitle: boolean; inMeta: boolean; inH1: boolean }[];
  topBigrams: { phrase: string; count: number }[];
  title: string;
  metaDescription: string;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "you", "are", "was",
  "were", "have", "has", "had", "not", "but", "can", "will", "all", "any", "into",
  "more", "than", "then", "also", "our", "out", "use", "using", "used", "about",
  "how", "what", "when", "where", "which", "who", "why", "one", "two", "its", "their",
]);

export function validatePublicHttpUrl(rawUrl: string): { valid: boolean; error?: string; normalized?: string } {
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol !== "http:" && u.protocol !== "https:") {
      return { valid: false, error: "Only http:// and https:// URLs are allowed." };
    }
    const host = u.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "0.0.0.0" ||
      host.startsWith("127.") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host.endsWith(".local")
    ) {
      return { valid: false, error: "Private, loopback, and local network addresses are blocked for security." };
    }
    return { valid: true, normalized: u.toString() };
  } catch {
    return { valid: false, error: "Please enter a valid URL including https://." };
  }
}

export function analyzeHtmlForSeo(html: string, baseUrl = "https://example.com"): SeoAuditReport {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  const title = (doc.querySelector("title")?.textContent || "").trim();
  const metaDescription = (
    doc.querySelector('meta[name="description"]')?.getAttribute("content") || ""
  ).trim();
  const canonical = (
    doc.querySelector('link[rel="canonical"]')?.getAttribute("href") || ""
  ).trim();
  const robots = (
    doc.querySelector('meta[name="robots"]')?.getAttribute("content") || ""
  ).trim();
  const viewport = (
    doc.querySelector('meta[name="viewport"]')?.getAttribute("content") || ""
  ).trim();

  const headingNodes = Array.from(doc.querySelectorAll("h1, h2, h3, h4"));
  const headings = headingNodes.map((n) => ({
    tag: n.tagName.toUpperCase(),
    text: (n.textContent || "").trim().slice(0, 120),
  }));
  const h1Texts = headings.filter((h) => h.tag === "H1").map((h) => h.text);

  const imgs = Array.from(doc.querySelectorAll("img"));
  const imagesMissingAlt = imgs.filter((img) => !(img.getAttribute("alt") || "").trim()).length;

  let baseHost = "";
  try {
    baseHost = new URL(baseUrl).hostname;
  } catch {
    baseHost = "";
  }

  let internalLinks = 0;
  let externalLinks = 0;
  Array.from(doc.querySelectorAll("a[href]")).forEach((a) => {
    const href = (a.getAttribute("href") || "").trim();
    if (!href || href.startsWith("#") || href.startsWith("javascript:")) return;
    if (href.startsWith("/")) {
      internalLinks++;
    } else {
      try {
        const host = new URL(href).hostname;
        if (baseHost && host === baseHost) internalLinks++;
        else externalLinks++;
      } catch {
        internalLinks++;
      }
    }
  });

  const ogTags: Record<string, string> = {};
  Array.from(doc.querySelectorAll('meta[property^="og:"]')).forEach((m) => {
    const prop = m.getAttribute("property");
    const content = m.getAttribute("content") || "";
    if (prop) ogTags[prop] = content;
  });

  const jsonLdCount = doc.querySelectorAll('script[type="application/ld+json"]').length;
  const bodyText = (doc.body?.textContent || "").replace(/\s+/g, " ").trim();
  const wordCount = bodyText ? bodyText.split(/\s+/).length : 0;

  const recommendations: string[] = [];
  if (!title) recommendations.push("Add a unique <title> tag (recommended 50–60 characters).");
  else if (title.length < 30 || title.length > 65)
    recommendations.push(`Title length is ${title.length} chars; aim for 50–60 characters.`);
  if (!metaDescription) recommendations.push("Add a meta description (recommended 120–160 characters).");
  else if (metaDescription.length < 70 || metaDescription.length > 165)
    recommendations.push(`Meta description is ${metaDescription.length} chars; aim for 120–160 characters.`);
  if (h1Texts.length === 0) recommendations.push("Add a primary <h1> heading.");
  else if (h1Texts.length > 1) recommendations.push(`Found ${h1Texts.length} <h1> tags; prefer a single primary H1.`);
  if (!canonical) recommendations.push("Add a <link rel=\"canonical\"> tag to prevent duplicate-content issues.");
  if (!viewport) recommendations.push("Add a mobile <meta name=\"viewport\"> tag.");
  if (imagesMissingAlt > 0) recommendations.push(`${imagesMissingAlt} image(s) are missing alt attributes.`);
  if (jsonLdCount === 0) recommendations.push("Consider adding relevant JSON-LD structured data.");
  if (Object.keys(ogTags).length === 0) recommendations.push("Add Open Graph (og:title, og:description) tags for social sharing.");

  return {
    title,
    titleLength: title.length,
    metaDescription,
    metaDescriptionLength: metaDescription.length,
    canonical,
    robots,
    viewport,
    h1Count: h1Texts.length,
    h1Texts,
    headings: headings.slice(0, 30),
    totalImages: imgs.length,
    imagesMissingAlt,
    internalLinks,
    externalLinks,
    ogTags,
    jsonLdCount,
    wordCount,
    recommendations,
  };
}

export function analyzeHtmlKeywords(html: string): KeywordAnalysisReport {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  const title = (doc.querySelector("title")?.textContent || "").trim();
  const metaDescription = (
    doc.querySelector('meta[name="description"]')?.getAttribute("content") || ""
  ).trim();
  const h1Text = Array.from(doc.querySelectorAll("h1"))
    .map((n) => n.textContent || "")
    .join(" ");

  doc.querySelectorAll("script, style, noscript").forEach((el) => el.remove());
  const text = (doc.body?.textContent || "").toLowerCase();
  const tokens = (text.match(/[a-z]{3,}/g) || []).filter((w) => !STOP_WORDS.has(w));

  const counts = new Map<string, number>();
  tokens.forEach((w) => counts.set(w, (counts.get(w) || 0) + 1));

  const titleLower = title.toLowerCase();
  const metaLower = metaDescription.toLowerCase();
  const h1Lower = h1Text.toLowerCase();

  const topKeywords = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word, count]) => ({
      word,
      count,
      densityPct: tokens.length > 0 ? Number(((count / tokens.length) * 100).toFixed(2)) : 0,
      inTitle: titleLower.includes(word),
      inMeta: metaLower.includes(word),
      inH1: h1Lower.includes(word),
    }));

  const bigramCounts = new Map<string, number>();
  for (let i = 0; i < tokens.length - 1; i++) {
    const phrase = `${tokens[i]} ${tokens[i + 1]}`;
    bigramCounts.set(phrase, (bigramCounts.get(phrase) || 0) + 1);
  }
  const topBigrams = Array.from(bigramCounts.entries())
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([phrase, count]) => ({ phrase, count }));

  return {
    wordCount: tokens.length,
    topKeywords,
    topBigrams,
    title,
    metaDescription,
  };
}
