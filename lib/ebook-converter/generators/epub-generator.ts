import { zipSync, strToU8, type Zippable } from "fflate";
import type { EbookDocument } from "../types";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function textToXhtmlParagraphs(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeXml(p).replace(/\n/g, "<br/>")}</p>`)
    .join("\n");
}

export function generateEpubBytes(doc: EbookDocument): Uint8Array {
  const uid = doc.metadata.identifier || `urn:uuid:${Date.now()}`;
  const title = escapeXml(doc.metadata.title || "Converted eBook");
  const author = escapeXml(doc.metadata.author || "Unknown Author");
  const lang = escapeXml(doc.metadata.language || "en");

  const zipFiles: Zippable = {};

  // 1. mimetype MUST be first and uncompressed (level: 0)
  zipFiles["mimetype"] = [strToU8("application/epub+zip"), { level: 0 }];

  // 2. META-INF/container.xml
  zipFiles["META-INF/container.xml"] = strToU8(
    `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`
  );

  // Build chapters (or image pages if image-only CBZ/PDF)
  const manifestItems: string[] = [
    `<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>`,
    `<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`,
    `<item id="css" href="style.css" media-type="text/css"/>`,
  ];
  const spineItems: string[] = [];
  const navLinks: string[] = [];
  const ncxNavPoints: string[] = [];

  zipFiles["OEBPS/style.css"] = strToU8(
    `body { font-family: Georgia, serif; line-height: 1.6; margin: 5%; color: #111; }
h1, h2 { font-family: sans-serif; margin-top: 1.2em; }
p { margin: 0.7em 0; }
img { max-width: 100%; height: auto; display: block; margin: 1em auto; }`
  );

  // Add images
  doc.images.forEach((img, idx) => {
    const ext = img.mimeType.includes("png")
      ? "png"
      : img.mimeType.includes("webp")
        ? "webp"
        : "jpg";
    const filename = `images/img_${idx + 1}.${ext}`;
    zipFiles[`OEBPS/${filename}`] = img.data;
    manifestItems.push(
      `<item id="img_${idx + 1}" href="${filename}" media-type="${escapeXml(img.mimeType)}"/>`
    );
  });

  const chaptersToWrite =
    doc.chapters.length > 0
      ? doc.chapters
      : doc.images.map((img, idx) => ({
          id: `page_${idx + 1}`,
          title: `Page ${idx + 1}`,
          html: `<div style="text-align:center;"><img src="images/img_${idx + 1}.${
            img.mimeType.includes("png") ? "png" : img.mimeType.includes("webp") ? "webp" : "jpg"
          }" alt="Page ${idx + 1}"/></div>`,
          text: "",
        }));

  chaptersToWrite.forEach((ch, idx) => {
    const num = idx + 1;
    const chapFile = `chap_${num}.xhtml`;
    const chapTitle = escapeXml(ch.title || `Chapter ${num}`);
    const bodyContent =
      ch.html && ch.html.trim().length > 0
        ? ch.html
        : `<h1>${chapTitle}</h1>\n${textToXhtmlParagraphs(ch.text)}`;

    const xhtml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="${lang}">
<head>
  <title>${chapTitle}</title>
  <link rel="stylesheet" type="text/css" href="style.css"/>
</head>
<body>
${bodyContent}
</body>
</html>`;

    zipFiles[`OEBPS/${chapFile}`] = strToU8(xhtml);
    manifestItems.push(
      `<item id="chap_${num}" href="${chapFile}" media-type="application/xhtml+xml"/>`
    );
    spineItems.push(`<itemref idref="chap_${num}"/>`);
    navLinks.push(`<li><a href="${chapFile}">${chapTitle}</a></li>`);
    ncxNavPoints.push(
      `<navPoint id="navPoint-${num}" playOrder="${num}">
  <navLabel><text>${chapTitle}</text></navLabel>
  <content src="${chapFile}"/>
</navPoint>`
    );
  });

  zipFiles["OEBPS/nav.xhtml"] = strToU8(
    `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">
<head><title>Table of Contents</title></head>
<body>
<nav epub:type="toc" id="toc">
  <h1>Table of Contents</h1>
  <ol>${navLinks.join("\n")}</ol>
</nav>
</body>
</html>`
  );

  zipFiles["OEBPS/toc.ncx"] = strToU8(
    `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head><meta name="dtb:uid" content="${escapeXml(uid)}"/></head>
  <docTitle><text>${title}</text></docTitle>
  <navMap>${ncxNavPoints.join("\n")}</navMap>
</ncx>`
  );

  zipFiles["OEBPS/content.opf"] = strToU8(
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="bookid" version="3.0">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">${escapeXml(uid)}</dc:identifier>
    <dc:title>${title}</dc:title>
    <dc:creator>${author}</dc:creator>
    <dc:language>${lang}</dc:language>
  </metadata>
  <manifest>
    ${manifestItems.join("\n    ")}
  </manifest>
  <spine toc="ncx">
    ${spineItems.join("\n    ")}
  </spine>
</package>`
  );

  return zipSync(zipFiles, { level: 6 });
}
