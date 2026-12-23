import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const outDir = path.join(rootDir, "out");

if (!fs.existsSync(outDir)) {
  console.error("ERROR: out/ directory not found. Run production build first.");
  process.exit(1);
}

function walkHtml(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(walkHtml(full));
    else if (entry.name.endsWith(".html")) results.push(full);
  }
  return results;
}

const htmlFiles = walkHtml(outDir);
const validRouteSet = new Set(["/"]);
for (const f of htmlFiles) {
  let rel = "/" + path.relative(outDir, f).replace(/\\/g, "/");
  if (rel === "/index.html") rel = "/";
  else if (rel.endsWith("/index.html")) rel = rel.slice(0, -11) || "/";
  else rel = rel.replace(/\.html$/, "");
  validRouteSet.add(rel);
}

const critical = [];
const warnings = [];
const titles = new Map();
const descs = new Map();
const canonicals = new Map();
const indexableRoutes = [];

function addIssue(list, severity, route, finding, evidence) {
  list.push({ severity, route, finding, evidence });
}

for (const f of htmlFiles) {
  let rel = "/" + path.relative(outDir, f).replace(/\\/g, "/");
  if (rel === "/index.html") rel = "/";
  else if (rel.endsWith("/index.html")) rel = rel.slice(0, -11) || "/";
  else rel = rel.replace(/\.html$/, "");

  if (rel === "/_not-found" || rel === "/404" || rel === "/tools/[slug]") continue;
  indexableRoutes.push(rel);

  const html = fs.readFileSync(f, "utf8");
  if (html.trim().length < 100) {
    addIssue(critical, "CRITICAL", rel, "Empty or truncated HTML file", `${html.length} bytes`);
  }

  // Titles
  const titleM = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  const title = titleM ? titleM[1].trim() : "";
  if (!title) addIssue(critical, "CRITICAL", rel, "Missing <title>", "");
  else titles.set(title, [...(titles.get(title) || []), rel]);

  // Meta descriptions
  const descM =
    html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/i) ||
    html.match(/<meta[^>]*content="([^"]*)"[^>]*name="description"/i);
  const desc = descM ? descM[1].trim() : "";
  if (!desc) addIssue(critical, "CRITICAL", rel, "Missing meta description", "");
  else descs.set(desc, [...(descs.get(desc) || []), rel]);

  // Canonicals
  const canMatches = [
    ...html.matchAll(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/gi),
    ...html.matchAll(/<link[^>]*href="([^"]*)"[^>]*rel="canonical"/gi),
  ];
  const uniqueCanOnPage = [...new Set(canMatches.map((m) => m[1].trim()))];
  if (uniqueCanOnPage.length === 0) {
    addIssue(critical, "CRITICAL", rel, "Missing canonical link", "");
  } else if (uniqueCanOnPage.length > 1) {
    addIssue(critical, "CRITICAL", rel, "Multiple conflicting canonical links", uniqueCanOnPage.join(", "));
  } else {
    const can = uniqueCanOnPage[0];
    if (!can.startsWith("https://toolsatzero.com")) {
      addIssue(critical, "CRITICAL", rel, "Non-HTTPS or external canonical", can);
    }
    if (rel !== "/" && can === "https://toolsatzero.com") {
      addIssue(critical, "CRITICAL", rel, "Unintended homepage canonical inheritance", can);
    }
    canonicals.set(can, [...(canonicals.get(can) || []), rel]);
  }

  // Headings
  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
  if (h1Matches.length === 0) addIssue(warnings, "HIGH", rel, "Missing <h1>", "");
  else if (h1Matches.length > 1) {
    addIssue(warnings, "HIGH", rel, "Multiple <h1> elements", `${h1Matches.length} H1 tags`);
  }

  // Open Graph & Twitter
  if (!/property="og:title"/i.test(html)) addIssue(warnings, "MEDIUM", rel, "Missing og:title", "");
  if (!/property="og:description"/i.test(html)) addIssue(warnings, "MEDIUM", rel, "Missing og:description", "");
  const ogImgM =
    html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]*)"/i) ||
    html.match(/<meta[^>]*content="([^"]*)"[^>]*property="og:image"/i);
  if (!ogImgM) {
    addIssue(warnings, "MEDIUM", rel, "Missing og:image", "");
  } else {
    const imgUrl = ogImgM[1].trim();
    if (!imgUrl.startsWith("https://toolsatzero.com/")) {
      addIssue(warnings, "MEDIUM", rel, "Invalid or relative og:image URL", imgUrl);
    } else {
      const assetPath = path.join(outDir, imgUrl.replace("https://toolsatzero.com/", ""));
      if (!fs.existsSync(assetPath)) {
        addIssue(critical, "CRITICAL", rel, "og:image points to missing asset", imgUrl);
      }
    }
  }
  if (!/name="twitter:card"/i.test(html)) addIssue(warnings, "MEDIUM", rel, "Missing twitter:card", "");

  // JSON-LD
  const ldMatches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  for (const m of ldMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      if (!parsed || (typeof parsed === "object" && Object.keys(parsed).length === 0)) {
        addIssue(critical, "CRITICAL", rel, "Empty JSON-LD schema object", "");
      }
    } catch (err) {
      addIssue(critical, "CRITICAL", rel, "Invalid JSON-LD syntax", err.message);
    }
  }

  // Internal links
  const hrefMatches = [...html.matchAll(/\bhref="(\/[^"#?]*)/gi)];
  for (const m of hrefMatches) {
    const target = m[1].replace(/\/$/, "") || "/";
    if (
      target.startsWith("/_next") ||
      target.startsWith("/js") ||
      target.startsWith("/wasm") ||
      target.startsWith("/workers") ||
      /\.(svg|ico|png|jpg|webp|txt|xml)$/i.test(target)
    ) {
      continue;
    }
    if (!validRouteSet.has(target)) {
      addIssue(critical, "CRITICAL", rel, "Broken internal link", target);
    }
  }
}

for (const [t, arr] of titles.entries()) {
  if (arr.length > 1) addIssue(warnings, "HIGH", arr.join(", "), "Duplicate title", t);
}
for (const [d, arr] of descs.entries()) {
  if (arr.length > 1) addIssue(warnings, "HIGH", arr.join(", "), "Duplicate meta description", d.slice(0, 80));
}
for (const [c, arr] of canonicals.entries()) {
  if (arr.length > 1) addIssue(critical, "CRITICAL", arr.join(", "), "Duplicate canonical destination", c);
}

// Sitemap check
const sitemapPath = path.join(outDir, "sitemap.xml");
let sitemapUrls = [];
if (!fs.existsSync(sitemapPath)) {
  addIssue(critical, "CRITICAL", "/sitemap.xml", "Missing sitemap.xml in out/", "");
} else {
  const xml = fs.readFileSync(sitemapPath, "utf8");
  sitemapUrls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  const seen = new Set();
  for (const u of sitemapUrls) {
    if (seen.has(u)) addIssue(warnings, "MEDIUM", "/sitemap.xml", "Duplicate URL in sitemap", u);
    seen.add(u);
    try {
      const p = new URL(u).pathname.replace(/\/$/, "") || "/";
      if (!validRouteSet.has(p)) {
        addIssue(critical, "CRITICAL", "/sitemap.xml", "Sitemap URL missing from out/", u);
      }
    } catch {
      addIssue(critical, "CRITICAL", "/sitemap.xml", "Malformed URL in sitemap", u);
    }
  }
}

// Robots check
const robotsPath = path.join(outDir, "robots.txt");
if (!fs.existsSync(robotsPath)) {
  addIssue(critical, "CRITICAL", "/robots.txt", "Missing robots.txt in out/", "");
} else {
  const rtxt = fs.readFileSync(robotsPath, "utf8");
  if (!rtxt.includes("Sitemap: https://toolsatzero.com/sitemap.xml")) {
    addIssue(warnings, "HIGH", "/robots.txt", "Missing Sitemap declaration", rtxt);
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  totalHtmlPages: indexableRoutes.length,
  totalSitemapUrls: sitemapUrls.length,
  criticalCount: critical.length,
  warningCount: warnings.length,
  critical,
  warnings,
};

fs.writeFileSync(path.join(rootDir, "seo-report.json"), JSON.stringify(report, null, 2));
const txtLines = [
  `ToolsAtZero Post-Build SEO Report (${report.generatedAt})`,
  `HTML Pages: ${report.totalHtmlPages} | Sitemap URLs: ${report.totalSitemapUrls}`,
  `Critical Issues: ${report.criticalCount} | Warnings: ${report.warningCount}`,
  "",
  "--- CRITICAL ---",
  ...critical.map((i) => `[${i.severity}] ${i.route} — ${i.finding} (${i.evidence})`),
  "",
  "--- WARNINGS ---",
  ...warnings.map((i) => `[${i.severity}] ${i.route} — ${i.finding} (${i.evidence})`),
];
fs.writeFileSync(path.join(rootDir, "seo-report.txt"), txtLines.join("\n"));

console.log(txtLines.slice(0, 4).join("\n"));
if (critical.length > 0) {
  console.error("CRITICAL SEO FAILURES DETECTED:");
  critical.slice(0, 20).forEach((i) => console.error(`  - ${i.route}: ${i.finding} (${i.evidence})`));
  process.exit(1);
}
console.log("SEO BUILD GATE PASSED.");
