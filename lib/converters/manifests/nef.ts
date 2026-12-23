import { ConverterManifest } from "../types";

const nefManifest: ConverterManifest = {
  slug: "nef-to-webp",
  title: "Nikon RAW (NEF) Converter",
  description: "Batch convert Nikon RAW (.NEF) images to WebP, JPG, and PNG formats locally in your browser.",
  category: "raw",
  pluginId: "nikon-nef-decoder",
  defaultOutput: "webp",
  supportedOutputs: ["webp", "jpg", "png"],
  capabilities: {
    quality: true,
    resize: true,
    metadata: true
  },
  seo: {
    title: "Free Nikon NEF to WebP/JPG/PNG Converter - Local & Secure",
    description: "Batch convert Nikon RAW (.NEF) images to WebP, JPG, and PNG formats directly in your browser. 100% secure client-side sandbox with zero uploads.",
    keywords: ["nikon nef converter", "nef to webp", "nef to jpg", "batch nef conversion", "nef metadata stripper", "ToolsAtZero"],
    faq: [
      {
        question: "How does this process Nikon NEF files without a server?",
        answer: "This tool parses the binary TIFF-based container structure of the Nikon NEF format locally in-browser. It extracts the embedded high-resolution JPEG preview block, loads it as an ImageBitmap, and uses an OffscreenCanvas thread to encode it to your selected format. No data ever leaves your device."
      },
      {
        question: "Are my photos uploaded to any external server?",
        answer: "No. The entire conversion process occurs locally within your browser's sandbox. Files are never transmitted over the network, ensuring 100% data confidentiality and privacy."
      },
      {
        question: "Is there a file size limit for Nikon NEF files?",
        answer: "You can load NEF files up to 100MB each and upload up to 100 images per batch. Since processing runs locally in browser memory, performance depends on your device's RAM capacity."
      },
      {
        question: "Can I batch convert files and download them in a ZIP?",
        answer: "Yes! You can load dozens of NEF files, customize settings, and click convert. The engine schedules threads sequentially in a worker pool and bundles all completed files into a client-side generated ZIP archive instantly."
      }
    ],
    howTo: [
      "Drag and drop up to 100 Nikon NEF RAW images into the upload zone.",
      "Choose output format (WebP, JPG, or PNG) and adjust compression quality settings.",
      "Toggle metadata stripping if you want to remove camera EXIF headers.",
      "Click 'Start Conversion' and watch the processing queue progress.",
      "Click 'Download ZIP' to save all converted files instantly to your device."
    ],
    overview: "Nikon RAW (.NEF) files contain raw sensor data, metadata headers, and multiple embedded preview images. While these files are perfect for professional post-processing, their massive sizes (typically 20MB to 80MB) make them impractical for web sharing, email attachments, or quick previews. Our tool enables you to convert NEF files to optimized web-ready images locally.",
    supportedCameras: [
      "Nikon Z9, Z8, Z7, Z7 II, Z6, Z6 II, Z5, Z50, Zfc, Z30",
      "Nikon D850, D780, D750, D610, D500",
      "Nikon D7500, D5600, D3500 series",
      "Nikon D5, D6 professional bodies"
    ],
    whyUse: "Unlike other online converters that force you to upload large RAW files (often containing sensitive geotags and camera profiles) to remote servers, ToolsAtZero processes everything locally in browser memory. This guarantees total privacy, works instantly without network bottlenecks, and saves you gigabytes of bandwidth.",
    features: [
      "100% Client-Side Sandboxing",
      "Batch conversion up to 100 files simultaneously",
      "Dynamic multi-threaded worker pool queue scheduling",
      "EXIF camera metadata stripping option",
      "Dynamic quality compression slider",
      "Lazy preview loading and high-res lightbox"
    ],
    howItWorks: "When you drag a file, our engine reads its bytes locally into an ArrayBuffer. A Web Worker executes a TIFF parser to find the offsets of the largest JPEG preview block. This block is decoded natively to an ImageBitmap and written to an OffscreenCanvas where we apply quality ratios and export a light WebP/JPG/PNG blob.",
    troubleshooting: [
      "If the browser tab freezes, reduce the concurrent threads slider in settings to prevent RAM exhaustion.",
      "Ensure you are using a modern browser (Chrome, Safari, Firefox, or Edge) that supports WebAssembly and OffscreenCanvas.",
      "If a file fails, check if the raw NEF file is corrupted or contains no embedded preview data."
    ]
  }
};

export default nefManifest;
