import { strToU8 } from "fflate";
import type { EbookDocument } from "../types";

function escXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function generateFb2Bytes(doc: EbookDocument): Uint8Array {
  const title = escXml(doc.metadata.title || "Converted Book");
  const authorParts = (doc.metadata.author || "Unknown Author").split(/\s+/);
  const firstName = escXml(authorParts[0] || "Unknown");
  const lastName = escXml(authorParts.slice(1).join(" ") || "Author");
  const lang = escXml(doc.metadata.language || "en");

  const sectionsXml = doc.chapters
    .map((ch) => {
      const paras = ch.text
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => `      <p>${escXml(p)}</p>`)
        .join("\n");
      return `    <section>\n      <title><p>${escXml(ch.title)}</p></title>\n${paras}\n    </section>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<FictionBook xmlns="http://www.gribuser.ru/xml/fictionbook/2.0">
  <description>
    <title-info>
      <author><first-name>${firstName}</first-name><last-name>${lastName}</last-name></author>
      <book-title>${title}</book-title>
      <lang>${lang}</lang>
    </title-info>
  </description>
  <body>
${sectionsXml}
  </body>
</FictionBook>`;

  return strToU8(xml);
}
