import type { ToolFaqItem } from "./index";

export interface ProfileOverride {
  keyTakeaways: string[];
  limitations: string[];
  troubleshooting?: string[];
  extraFaqs?: ToolFaqItem[];
}

export const PRIORITY_TOOL_OVERRIDES: Record<string, ProfileOverride> = {
  // ── PDF TOOLS ──
  "split-pdf": {
    keyTakeaways: [
      "Extracts individual pages or custom page ranges from a PDF into separate downloadable PDFs locally.",
      "Preserves original vector text, fonts, and page dimensions using pdf-lib.",
      "Supports multi-range selection without uploading confidential documents.",
    ],
    limitations: [
      "Encrypted PDFs must be unlocked before pages can be split.",
      "Very large PDFs with hundreds of high-DPI scanned pages depend on browser tab RAM.",
    ],
    troubleshooting: [
      "Verify page ranges use valid 1-indexed numbers (e.g., 1-3, 5) within total page count.",
      "For huge scanned PDFs on mobile, split smaller batches of pages at a time.",
    ],
  },
  "word-to-pdf": {
    keyTakeaways: [
      "Converts .docx Word documents into downloadable PDFs directly in your browser.",
      "Processes document text and basic structure locally without uploading files.",
      "Outputs standard PDF files readable across desktop and mobile viewers.",
    ],
    limitations: [
      "Browser-based DOCX-to-PDF rendering may simplify complex Word macros, custom fonts, or multi-column tables.",
      "Legacy binary .doc files are not supported; save as .docx first.",
    ],
  },
  "pdf-to-image": {
    keyTakeaways: [
      "Renders PDF pages to PNG or JPG images locally using PDF.js and HTML5 Canvas.",
      "Allows per-page download or batch ZIP export for multi-page documents.",
      "Supports adjustable render scale for sharper text or smaller image files.",
    ],
    limitations: [
      "Higher render scales (3x+) increase memory usage on multi-page PDFs.",
      "Password-protected PDFs require unlocking before rendering.",
    ],
  },
  "image-to-pdf": {
    keyTakeaways: [
      "Combines JPG, PNG, and WebP images into a single PDF document locally.",
      "Supports page orientation, margins, and image ordering before export.",
      "Enforces 30 MB per-image and 36 MP mobile pixel caps to prevent browser crashes.",
    ],
    limitations: [
      "Animated WebP/GIF inputs flatten to their first frame.",
      "Adding dozens of full-resolution phone photos on mobile can hit tab memory limits.",
    ],
  },
  "unlock-pdf": {
    keyTakeaways: [
      "Removes owner/permission restrictions or user passwords from authorized PDFs locally.",
      "Does not transmit your password or PDF file to any server.",
      "Outputs an unrestricted PDF copy for printing or merging.",
    ],
    limitations: [
      "Requires the valid password when a PDF is encrypted with a user open-password.",
      "Does not brute-force or crack unknown strong AES-256 PDF passwords.",
    ],
  },
  "protect-pdf": {
    keyTakeaways: [
      "Applies PDF password encryption and permission flags locally in your browser.",
      "Keeps both the source PDF and your chosen password in local browser memory.",
      "Produces a password-gated PDF file for sharing.",
    ],
    limitations: [
      "Store your password safely; ToolsAtZero cannot recover forgotten PDF passwords.",
      "PDF viewer enforcement of print/copy restriction flags varies by third-party reader.",
    ],
  },
  "rotate-pdf": {
    keyTakeaways: [
      "Rotates individual PDF pages or the entire document by 90°, 180°, or 270° locally.",
      "Shows page thumbnails and preserves original page order and vector content.",
      "Exports a clean updated PDF without re-rasterizing text.",
    ],
    limitations: [
      "Encrypted PDFs must be unlocked before rotation metadata can be saved.",
      "Thumbnail rendering for 100+ page PDFs may take a few seconds on mobile.",
    ],
  },
  "pdf-extract-pages": {
    keyTakeaways: [
      "Extracts selected pages from a PDF into a new single PDF document locally.",
      "Preserves original page quality, links, and vector text.",
      "Ideal for pulling specific chapters, invoices, or forms from larger packets.",
    ],
    limitations: [
      "Encrypted PDFs cannot be parsed until unlocked.",
      "Selecting pages out of total range will be ignored.",
    ],
  },
  "excel-to-pdf": {
    keyTakeaways: [
      "Converts .xlsx/.xls/.csv spreadsheet tables into a structured PDF locally.",
      "Processes financial and tabular data in browser memory without uploads.",
      "Formats sheet rows cleanly for A4/Letter printing.",
    ],
    limitations: [
      "Very wide spreadsheets with many columns may wrap or scale down to fit page width.",
      "Embedded Excel charts, VBA macros, and pivot slicers are not rendered.",
    ],
  },
  "powerpoint-to-pdf": {
    keyTakeaways: [
      "Converts .pptx slide decks into a portable PDF locally in your browser.",
      "Extracts slide text and basic layout without server uploads.",
      "Produces a single PDF ready for sharing or printing.",
    ],
    limitations: [
      "Complex PowerPoint animations, custom fonts, and embedded videos are not preserved in static PDF export.",
      "Legacy binary .ppt files should be saved as .pptx first.",
    ],
  },
  "crop-pdf": {
    keyTakeaways: [
      "Adjusts PDF CropBox/MediaBox margins locally to trim whitespace or headers.",
      "Preserves underlying vector text and searchability.",
      "Applies custom crop coordinates across pages without server uploads.",
    ],
    limitations: [
      "Cropping updates the visible CropBox; underlying PDF objects outside the box may still exist in the file.",
      "Mixed-size pages in one PDF may require uniform margin ratios.",
    ],
  },
  "add-pdf-page-numbers": {
    keyTakeaways: [
      "Stamps sequential page numbers onto every PDF page locally using pdf-lib.",
      "Supports custom position (header/footer, left/center/right) and starting number.",
      "Preserves existing PDF text and vector graphics.",
    ],
    limitations: [
      "Password-protected PDFs must be unlocked first.",
      "Numbers are drawn at fixed coordinates and may overlap existing footer text if margins are tight.",
    ],
  },
  "add-watermark-to-pdf": {
    keyTakeaways: [
      "Applies custom text watermarks with adjustable opacity, size, and rotation locally.",
      "Processes confidential drafts in browser memory without server uploads.",
      "Stamps across all pages in one pass.",
    ],
    limitations: [
      "Encrypted PDFs cannot be modified until unlocked.",
      "Watermark text is overlaid as PDF content and may be obscured by opaque top-layer annotations in some viewers.",
    ],
  },
  "remove-pdf-pages": {
    keyTakeaways: [
      "Deletes unwanted pages from a PDF locally and exports the remaining pages.",
      "Preserves original formatting and vector text on all kept pages.",
      "Runs entirely in browser memory.",
    ],
    limitations: [
      "At least one page must remain in the exported PDF.",
      "Encrypted PDFs must be unlocked before pages can be removed.",
    ],
  },
  "edit-pdf-metadata": {
    keyTakeaways: [
      "Updates PDF Title, Author, Subject, Keywords, and Creator metadata locally.",
      "Reads existing document properties in browser memory without uploads.",
      "Exports a clean PDF with updated XMP/Info dictionary fields.",
    ],
    limitations: [
      "Password-protected PDFs must be unlocked before saving metadata.",
      "Does not alter visible page content or strip embedded image EXIF tags.",
    ],
  },

  // ── IMAGE & GOV DOCUMENT TOOLS ──
  "image-resizer": {
    keyTakeaways: [
      "Resizes JPG, PNG, and WebP images to exact pixel dimensions locally via Canvas.",
      "Supports aspect-ratio lock and instant before/after dimension preview.",
      "Enforces 30 MB file and 36 MP mobile (100 MP desktop) caps.",
    ],
    limitations: [
      "Upscaling small images to much larger pixel dimensions can introduce blur.",
      "Animated GIF/WebP inputs export as a single static frame.",
    ],
  },
  "image-cropper": {
    keyTakeaways: [
      "Crops images to freeform or preset aspect ratios (1:1, 4:3, 16:9) locally.",
      "Touch- and mouse-friendly crop frame with instant preview.",
      "Exports cropped JPG, PNG, or WebP without server upload.",
    ],
    limitations: [
      "Inputs exceeding 30 MB or 12,000 px per side are rejected to prevent memory crashes.",
      "Cropping permanently discards pixels outside the selected area in the exported copy.",
    ],
  },
  "png-to-jpg": {
    keyTakeaways: [
      "Converts PNG images to smaller JPEG files locally in your browser.",
      "Flattens transparent PNG areas cleanly onto a solid background (white by default).",
      "Supports adjustable JPEG quality before download.",
    ],
    limitations: [
      "JPEG does not support alpha transparency; transparent areas become opaque.",
      "Lossy JPEG compression may soften sharp text or UI screenshots.",
    ],
  },
  "jpg-to-png": {
    keyTakeaways: [
      "Converts JPEG photographs into lossless PNG format locally.",
      "Useful when an upload portal strictly requires .png format or lossless editing.",
      "Runs in browser Canvas without uploading photos.",
    ],
    limitations: [
      "Converting JPG to PNG increases file size and does not restore detail already lost in JPEG compression.",
      "Does not automatically remove backgrounds from opaque photos.",
    ],
  },
  "heic-to-jpg": {
    keyTakeaways: [
      "Converts iPhone/iPad HEIC and HEIF photos to standard JPG locally via heic2any.",
      "Supports multiple file uploads, quality control, and batch ZIP download.",
      "Corrects orientation and validates HEIC signatures in browser memory.",
    ],
    limitations: [
      "Decoding large batches of 48 MP ProRAW/HEIC files can be memory-intensive on older phones.",
      "Live Photo video tracks embedded in HEIC containers are not exported.",
    ],
  },
  "rotate-image": {
    keyTakeaways: [
      "Rotates images 90°, 180°, 270° or flips horizontally/vertically locally.",
      "Preserves PNG transparency and supports JPG, PNG, and WebP export.",
      "Supports batch rotation without uploading images.",
    ],
    limitations: [
      "Re-encoding JPEG outputs applies standard canvas compression.",
      "Inputs over 30 MB or 36 MP on mobile are blocked for tab stability.",
    ],
  },
  "convert-dpi": {
    keyTakeaways: [
      "Updates JPEG/PNG DPI resolution metadata (e.g., 200 DPI, 300 DPI) locally.",
      "Optionally scales pixel dimensions to match physical print measurements.",
      "Useful for exam, visa, and print-ready document submissions.",
    ],
    limitations: [
      "WebP and some browser viewers ignore embedded DPI metadata; print/portal validators read JFIF/pHYs headers.",
      "Increasing DPI metadata alone does not add optical detail to a low-resolution photo.",
    ],
  },
  "passport-photo-maker": {
    keyTakeaways: [
      "Crops portraits to US 2×2 inch, 35×45 mm, or custom passport-style dimensions locally.",
      "Includes adjustable head-positioning guide and A4 multi-photo printable sheet export (JPEG/PDF).",
      "Supports white, light blue, and custom background options.",
    ],
    limitations: [
      "Head-positioning overlay is visual guidance only — not official biometric compliance verification.",
      "Not affiliated with the US Department of State, Passport Seva, or any government agency.",
    ],
  },
  "passport-size-photo": {
    keyTakeaways: [
      "Prepares passport-style photos and printable A4 sheets locally in your browser.",
      "Supports configurable presets for India, visa, and custom dimensions.",
      "Exports single photos or multi-copy A4 sheets as JPEG or local PDF.",
    ],
    limitations: [
      "Different embassies and portals enforce distinct background and head-ratio rules; verify official specs before submission.",
      "Face-placement guide is an aid, not automated biometric validation.",
    ],
  },
  "pan-card-photo-resize": {
    keyTakeaways: [
      "Crops and resizes portraits for Protean (NSDL: 2.5×3.5 cm, ≤50 KB) and UTIITSL (213×213 px, <30 KB) presets locally.",
      "Injects 200/300 DPI metadata and targets exact KB file-size limits.",
      "Displays before/after preview and final byte size before download.",
    ],
    limitations: [
      "ToolsAtZero is independent and not affiliated with Protean, UTIITSL, or the Income Tax Department.",
      "Very strict KB caps may require slightly softer JPEG quality.",
    ],
  },
  "signature-resize": {
    keyTakeaways: [
      "Automatically detects and trims empty whitespace around handwritten signatures locally.",
      "Preserves original signature proportions (no stretching) with manual crop override.",
      "Supports grayscale, black-and-white contrast, transparent PNG, or portal-sized JPEG.",
    ],
    limitations: [
      "Faint pencil or low-contrast phone photos on lined paper may leave background marks after thresholding.",
      "Does not generate, imitate, or forge handwritten signatures.",
    ],
  },
  "driving-licence-photo": {
    keyTakeaways: [
      "Crops and compresses portrait photos for driving licence application portals locally.",
      "Supports custom pixel/cm dimensions, DPI metadata, and KB target compression.",
      "Exports standard JPEG without uploading ID photos.",
    ],
    limitations: [
      "State RTOs and Parivahan portals may update dimension/KB rules independently.",
      "Not affiliated with MoRTH or any transport authority.",
    ],
  },
  "voter-id-photo": {
    keyTakeaways: [
      "Prepares portrait photographs for Voter ID / NVSP / ECI Form 6 portals locally.",
      "Supports cropping, resizing, DPI metadata, and target KB JPEG export.",
      "Keeps personal portrait photos in local browser memory.",
    ],
    limitations: [
      "Does not guarantee Election Commission of India (ECI) portal acceptance.",
      "Always verify active NVSP portal size limits before uploading.",
    ],
  },
  "photo-enhancer": {
    keyTakeaways: [
      "Adjusts brightness, contrast, saturation, exposure, and sharpness locally on Canvas.",
      "Provides live before-and-after comparison and instant reset.",
      "Exports JPG, PNG, or WebP without server uploads.",
    ],
    limitations: [
      "Cannot recover severely clipped highlights, motion blur, or extreme out-of-focus shots.",
      "Bounded by 30 MB / 36 MP mobile image limits.",
    ],
  },
  "add-name-date": {
    keyTakeaways: [
      "Adds Name and Date of Photo (DOP) text strips onto exam/application photos locally.",
      "Supports custom font size, background strip, and target JPEG KB compression.",
      "Touch- and desktop-friendly preview before download.",
    ],
    limitations: [
      "Verify whether your specific exam (SSC, UPSC, etc.) requires a white strip below the photo or overlaid text.",
      "Not affiliated with any examination board.",
    ],
  },
  "image-watermark-remover": {
    keyTakeaways: [
      "Paints out unwanted marks, timestamps, or watermarks locally using in-browser inpainting.",
      "Allows adjustable brush size and before/after preview without server uploads.",
      "Intended only for images you own or have rights to edit.",
    ],
    limitations: [
      "Large or complex textured areas behind a mark may show visible blending artifacts.",
      "Do not use to strip copyright notices from third-party protected media.",
    ],
  },
  "svg-to-png": {
    keyTakeaways: [
      "Rasterizes vector SVG files or SVG code into crisp PNG images locally.",
      "Supports custom output scale/dimensions while preserving transparent backgrounds.",
      "Runs completely in browser Canvas.",
    ],
    limitations: [
      "External `<image>` URLs or external webfonts referenced inside an SVG may be blocked by browser Canvas CORS rules.",
      "Animated SMIL/CSS SVGs export as a static frame.",
    ],
  },
  "base64-to-image": {
    keyTakeaways: [
      "Decodes Base64 data URIs or raw Base64 strings back into previewable PNG/JPG/WebP images locally.",
      "Allows one-click image download without sending data to a server.",
      "Detects image MIME headers automatically when present.",
    ],
    limitations: [
      "Corrupted, truncated, or non-image Base64 strings cannot be rendered.",
      "Very large Base64 strings (>20 MB) may slow browser text input.",
    ],
  },
  "color-picker": {
    keyTakeaways: [
      "Samples pixel colors from uploaded images or interactive pickers locally in HEX, RGB, and HSL.",
      "Copies color codes with one click without uploading reference artwork.",
      "Works on both desktop and mobile screens.",
    ],
    limitations: [
      "Browser EyeDropper API availability varies by OS/browser; uploaded image canvas sampling works everywhere.",
      "Color space accuracy follows sRGB browser canvas rendering.",
    ],
  },

  // ── DEVELOPER TOOLS ──
  "json-formatter": {
    keyTakeaways: [
      "Formats, validates, and minifies JSON payloads locally in JavaScript.",
      "Highlights exact syntax error positions on invalid JSON.",
      "Keeps API keys, configs, and payloads in browser memory.",
    ],
    limitations: [
      "Requires strict RFC 8259 JSON (no trailing commas, single quotes, or comments).",
      "Payloads above 10–20 MB may lag UI rendering on mobile devices.",
    ],
  },
  "base64-encoder-decoder": {
    keyTakeaways: [
      "Encodes UTF-8 text to Base64 and decodes Base64 back to readable text locally.",
      "Handles multi-byte Unicode characters and emojis safely.",
      "Zero network transmission of sensitive tokens or credentials.",
    ],
    limitations: [
      "Base64 is encoding, not encryption — never rely on it to secure secrets.",
      "Malformed Base64 padding or invalid characters will trigger a decode error.",
    ],
  },
  "url-encoder-decoder": {
    keyTakeaways: [
      "Percent-encodes and decodes URLs and query parameters locally via `encodeURIComponent` / `decodeURIComponent`.",
      "Fixes broken query strings containing spaces, ampersands, or Unicode characters.",
      "Runs instantaneously in browser memory.",
    ],
    limitations: [
      "Malformed `%` escape sequences (e.g., `%ZZ`) will throw a `URIError` during decode.",
      "Choose component encoding vs full-URI encoding depending on whether `:`, `/`, `?` should stay unescaped.",
    ],
  },
  "uuid-generator": {
    keyTakeaways: [
      "Generates cryptographically random UUID v4 identifiers locally using `crypto.randomUUID()` / `crypto.getRandomValues()`.",
      "Supports bulk generation and one-click copy.",
      "No server round-trip or ID logging.",
    ],
    limitations: [
      "Generates v4 random UUIDs; time-ordered UUID v7 or namespace v5 are not generated unless selected.",
      "Generated IDs are not stored after tab refresh.",
    ],
  },
  "hash-generator": {
    keyTakeaways: [
      "Computes cryptographic digests (SHA-256, SHA-512, SHA-1, etc.) locally using Web Crypto API.",
      "Sensitive strings and secrets never leave your browser.",
      "Provides instant lowercase/uppercase hex output.",
    ],
    limitations: [
      "Cryptographic hashes are one-way digests and cannot be reversed.",
      "Legacy MD5/SHA-1 should only be used for checksums, not password hashing.",
    ],
  },
  "regex-tester": {
    keyTakeaways: [
      "Tests JavaScript regular expressions with live match highlighting and flag toggles (`g`, `i`, `m`, `s`) locally.",
      "Displays captured groups and match indices in real time.",
      "Keeps log lines and test strings in browser memory.",
    ],
    limitations: [
      "Uses the browser's JavaScript RegExp engine; PCRE-only or Python-specific syntax may differ.",
      "Catastrophic backtracking patterns on large inputs can freeze the browser tab.",
    ],
  },
  "jwt-decoder": {
    keyTakeaways: [
      "Decodes JWT Header and Payload Base64Url segments locally in your browser.",
      "Inspects claims (`exp`, `iat`, `sub`, `iss`) without sending auth tokens to external servers.",
      "Highlights token structure cleanly for debugging.",
    ],
    limitations: [
      "Decoding a JWT does NOT verify its cryptographic signature without your secret/public key.",
      "Encrypted JWE tokens (5 dot-separated parts) cannot be read without decryption keys.",
    ],
  },
  "html-minifier": {
    keyTakeaways: [
      "Strips redundant whitespace and HTML comments locally to reduce markup size.",
      "Shows before/after byte savings instantly.",
      "Runs entirely in browser memory.",
    ],
    limitations: [
      "Whitespace inside `<pre>`, `<code>`, or `<textarea>` should be preserved carefully.",
      "Does not bundle or compile external CSS/JS assets.",
    ],
  },
  "css-minifier": {
    keyTakeaways: [
      "Removes CSS comments, newlines, and extra spaces locally to shrink stylesheet size.",
      "Reports exact byte reduction percentage.",
      "Zero server upload of proprietary styles.",
    ],
    limitations: [
      "Does not perform vendor autoprefixing or unused-CSS tree shaking.",
      "Unclosed braces or invalid CSS syntax in input remain invalid in output.",
    ],
  },
  "javascript-minifier": {
    keyTakeaways: [
      "Compresses JavaScript snippets by stripping comments and unnecessary whitespace locally.",
      "Displays original vs minified size immediately.",
      "Runs in browser memory without uploading source code.",
    ],
    limitations: [
      "Lightweight browser minification does not perform full AST dead-code elimination or module bundling like Terser/esbuild.",
      "Always test minified scripts before production deployment.",
    ],
  },
  "sql-formatter": {
    keyTakeaways: [
      "Formats raw SQL queries with consistent keyword casing and indentation locally.",
      "Improves readability for complex `SELECT`, `JOIN`, and CTE statements.",
      "Keeps internal database table/column names off external servers.",
    ],
    limitations: [
      "Formats SQL syntax visually; it does not validate schema or execute queries against a database.",
      "Vendor-specific procedural blocks (PL/SQL, T-SQL) may format conservatively.",
    ],
  },
  "xml-to-json": {
    keyTakeaways: [
      "Converts XML documents and attributes into structured JSON locally in your browser.",
      "Preserves nested elements and text nodes cleanly.",
      "No server upload for internal XML feeds or configs.",
    ],
    limitations: [
      "Malformed XML with unclosed tags will fail parsing.",
      "XML attributes and mixed text+element nodes map to conventions that may vary from custom parsers.",
    ],
  },
  "text-diff-checker": {
    keyTakeaways: [
      "Compares two text or code blocks line-by-line locally and highlights additions and deletions.",
      "Ideal for reviewing config edits, prose revisions, or JSON diffs privately.",
      "Runs in browser memory with zero logging.",
    ],
    limitations: [
      "Comparing files with tens of thousands of lines may feel slower on mobile CPUs.",
      "Line-ending differences (`CRLF` vs `LF`) can appear as changes if not normalized.",
    ],
  },
  "html-entities": {
    keyTakeaways: [
      "Encodes reserved characters (`<`, `>`, `&`, `\"`) to HTML entities and decodes them back locally.",
      "Prevents broken markup and unintended HTML rendering when pasting code snippets.",
      "Instant local conversion.",
    ],
    limitations: [
      "Encoding HTML entities is not a substitute for proper framework XSS sanitization in dynamic apps.",
      "Unknown custom named entities remain unchanged.",
    ],
  },

  // ── TEXT & OFFICE TOOLS ──
  "word-counter": {
    keyTakeaways: [
      "Counts words, characters (with/without spaces), sentences, paragraphs, and estimated reading time locally.",
      "Updates live as you type or paste drafts.",
      "Keeps unpublished articles and essays in browser memory.",
    ],
    limitations: [
      "Reading time is an estimate based on average WPM and varies by technical complexity.",
      "CJK languages without spaces count characters accurately, while word segmentation follows whitespace rules.",
    ],
  },
  "case-converter": {
    keyTakeaways: [
      "Converts text between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, and snake_case locally.",
      "Preserves original punctuation while transforming casing.",
      "One-click copy with no server upload.",
    ],
    limitations: [
      "Title Case uses standard English rules and may capitalize/lowercase domain-specific acronyms like `iOS` or `API` unless reviewed.",
      "Does not translate or spell-check text.",
    ],
  },
  "csv-to-json": {
    keyTakeaways: [
      "Parses CSV rows and header columns into structured JSON arrays locally.",
      "Handles quoted fields and commas inside cells.",
      "Runs in browser memory for private spreadsheets.",
    ],
    limitations: [
      "Assumes the first row contains column headers.",
      "Inconsistent column counts or unescaped quotes in malformed CSVs can shift values.",
    ],
  },
  "csv-to-excel": {
    keyTakeaways: [
      "Converts CSV data into downloadable `.xlsx` Excel workbooks locally.",
      "Preserves UTF-8 text and tabular row/column layout without server uploads.",
      "Opens cleanly in Microsoft Excel, LibreOffice, and Google Sheets.",
    ],
    limitations: [
      "Exports raw data values without custom cell colors, formulas, or charts.",
      "Very large CSVs (>50,000 rows) may require several seconds on mobile.",
    ],
  },
  "find-replace": {
    keyTakeaways: [
      "Finds and replaces words, phrases, or regex patterns across large text blocks locally.",
      "Supports case-sensitive matching and match counts.",
      "Zero server upload for private drafts or logs.",
    ],
    limitations: [
      "Global regex replacements without anchors can match unintended substrings — preview carefully.",
      "Changes are not persisted after closing the browser tab.",
    ],
  },
  "lorem-ipsum": {
    keyTakeaways: [
      "Generates placeholder paragraphs, sentences, or words locally for design mockups.",
      "Instant one-click copy without network requests.",
      "Configurable length for wireframes and typography testing.",
    ],
    limitations: [
      "Outputs standard Latin-style placeholder copy, not readable domain copy.",
      "Remember to replace placeholder text before publishing.",
    ],
  },
  "remove-duplicate-lines": {
    keyTakeaways: [
      "Deduplicates lists, emails, keywords, and log lines locally while preserving order.",
      "Reports how many duplicate lines were removed.",
      "Keeps private lists in browser memory.",
    ],
    limitations: [
      "Trailing whitespace or casing differences (`Apple` vs `apple`) count as distinct unless trimmed/normalized.",
      "Very large lists (>100,000 lines) depend on browser memory.",
    ],
  },
  "sort-text-lines": {
    keyTakeaways: [
      "Sorts text lines alphabetically (A–Z / Z–A), numerically, or by length locally.",
      "Supports case-insensitive and reverse sorting.",
      "Runs instantaneously in browser memory.",
    ],
    limitations: [
      "Mixed alphanumeric lines sort lexicographically unless numeric sort is selected.",
      "Blank lines may group at the top or bottom depending on sort direction.",
    ],
  },

  // ── WEB, TIME & BUSINESS TOOLS ──
  "meta-tag-generator": {
    keyTakeaways: [
      "Generates SEO title, meta description, Open Graph, and Twitter Card HTML tags locally.",
      "Previews tag lengths and outputs ready-to-paste `<head>` markup.",
      "Runs without server storage.",
    ],
    limitations: [
      "Search engines may rewrite displayed titles/snippets regardless of meta tags.",
      "Verify canonical URLs and OG image paths exist on your live domain.",
    ],
  },
  "robots-txt-generator": {
    keyTakeaways: [
      "Builds standards-compliant `robots.txt` rules (`Allow`, `Disallow`, `Sitemap`) locally.",
      "Supports custom User-Agent blocks for search crawlers.",
      "Exports clean plain text ready for your site root.",
    ],
    limitations: [
      "`robots.txt` controls crawling, not de-indexing; use `noindex` meta tags to remove pages from search indexes.",
      "A single misplaced `Disallow: /` blocks your entire site — review rules carefully.",
    ],
  },
  "epoch-converter": {
    keyTakeaways: [
      "Converts Unix timestamps (seconds or milliseconds) to human-readable UTC and local ISO dates locally.",
      "Supports reverse date-to-epoch conversion.",
      "Runs offline in browser memory.",
    ],
    limitations: [
      "10-digit timestamps represent seconds; 13-digit timestamps represent milliseconds — verify unit.",
      "Local display depends on your device clock and timezone.",
    ],
  },
  "time-zone-converter": {
    keyTakeaways: [
      "Converts meeting times across global IANA timezones locally using browser `Intl.DateTimeFormat`.",
      "Accounts for Daylight Saving Time (DST) transitions automatically.",
      "No server requests required.",
    ],
    limitations: [
      "Timezone rules rely on your OS/browser's installed IANA database.",
      "Always verify future recurring meetings around March/October DST shifts.",
    ],
  },
  "date-difference": {
    keyTakeaways: [
      "Calculates exact days, weeks, months, and years between two dates locally.",
      "Handles leap years accurately using Gregorian calendar math.",
      "Instant calculation with no data collection.",
    ],
    limitations: [
      "Month counts vary (28–31 days); total days is always the exact calendar count.",
      "Does not exclude public holidays unless a business-day schedule is used.",
    ],
  },
  "time-calculator": {
    keyTakeaways: [
      "Adds or subtracts hours, minutes, and seconds locally for timesheets and durations.",
      "Handles carry-over across 60-minute and 24-hour boundaries accurately.",
      "Runs in browser memory.",
    ],
    limitations: [
      "Calculates elapsed duration math, not timezone offsets.",
      "Negative duration results indicate net time subtracted below zero.",
    ],
  },
  "password-generator": {
    keyTakeaways: [
      "Generates random passwords locally using `crypto.getRandomValues()` (Web Crypto API).",
      "Supports customizable length and character sets (uppercase, lowercase, numbers, symbols).",
      "Passwords are never transmitted, logged, or stored.",
    ],
    limitations: [
      "Does not store generated passwords — save yours in a password manager immediately.",
      "Some legacy sites restrict specific symbols; uncheck symbols if rejected.",
    ],
  },
  "invoice-generator": {
    keyTakeaways: [
      "Creates itemized business invoices with tax/discount totals and exports PDF locally.",
      "Supports multiple currencies (USD, GBP, EUR, CAD, AUD, INR) and custom business logos.",
      "Keeps client billing details in your browser.",
    ],
    limitations: [
      "Does not file GST/VAT returns or connect to accounting/payment gateways.",
      "Verify tax rates and invoice numbering against your local accounting rules.",
    ],
  },
  "price-list-maker": {
    keyTakeaways: [
      "Builds multi-item shop price lists with discount pricing and exports PNG or PDF locally.",
      "Supports international currencies (USD, GBP, EUR, CAD, AUD, INR) and brand colors.",
      "Runs in browser memory.",
    ],
    limitations: [
      "Exports static PNG/PDF sheets; prices do not auto-sync with e-commerce inventory.",
      "Very long lists may span multiple PDF pages or require compact typography.",
    ],
  },
  "menu-generator": {
    keyTakeaways: [
      "Designs categorized restaurant/cafe menus with item descriptions and prices locally.",
      "Exports print- and share-ready PNG or PDF menus.",
      "No account or subscription required.",
    ],
    limitations: [
      "Produces static menu files; QR links to live menus require hosting the exported PDF/image yourself.",
      "Check font legibility at print scale before ordering physical prints.",
    ],
  },
  "visiting-card-generator": {
    keyTakeaways: [
      "Designs front/back business and visiting cards locally with PNG and PDF export.",
      "Supports custom contact details, logo upload, and brand color palettes.",
      "Runs in browser Canvas without server uploads.",
    ],
    limitations: [
      "Verify bleed/trim margins with your local print shop before bulk printing.",
      "Low-resolution logo uploads may appear soft when printed at 300 DPI.",
    ],
  },
  "instagram-post-generator": {
    keyTakeaways: [
      "Creates Square (1:1), Portrait (4:5), and Story (9:16) promotional graphics locally.",
      "Supports product photos, offer badges, pricing, and brand colors with PNG/JPG export.",
      "Runs in browser Canvas without uploading product assets.",
    ],
    limitations: [
      "Exports image files only; does not auto-post to Instagram.",
      "Very long promotional headlines may wrap tightly on 1:1 templates.",
    ],
  },
  "whatsapp-catalog-generator": {
    keyTakeaways: [
      "Builds single-product cards and multi-page product catalog PDFs/PNGs locally.",
      "Includes optional QR codes, contact numbers, and discount pricing.",
      "Runs in browser memory.",
    ],
    limitations: [
      "Creates shareable catalog files only; does not sync with WhatsApp Business API automatically.",
      "High-resolution product photos are capped at 30 MB / 36 MP on mobile.",
    ],
  },
};
