import { ConverterManifest } from "../types";

const dngManifest: ConverterManifest = {
  slug: "dng-to-webp",
  title: "Adobe RAW (DNG) Converter",
  description: "Batch convert Adobe Digital Negative (.DNG) images to WebP, JPG, and PNG formats locally in your browser.",
  category: "raw",
  pluginId: "adobe-dng-decoder",
  defaultOutput: "webp",
  supportedOutputs: ["webp", "jpg", "png"],
  capabilities: {
    quality: true,
    resize: true,
    metadata: true
  },
  seo: {
    title: "Free Adobe DNG to WebP/JPG/PNG Converter - Local & Secure",
    description: "Batch convert Adobe Digital Negative (.DNG) images to WebP, JPG, and PNG formats directly in your browser. 100% secure client-side sandbox with zero uploads.",
    keywords: ["adobe dng converter", "dng to webp", "dng to jpg", "batch dng conversion", "dng metadata stripper", "ToolsAtZero"],
    faq: [
      {
        question: "How does this process Adobe DNG files without a server?",
        answer: "This tool parses the binary TIFF container structure of the Adobe DNG format locally in-browser. It extracts the embedded high-resolution JPEG preview block, loads it as an ImageBitmap, and uses an OffscreenCanvas thread to encode it to your selected format. No data ever leaves your device."
      },
      {
        question: "Are my photos uploaded to any external server?",
        answer: "No. The entire conversion process occurs locally within your browser's sandbox. Files are never transmitted over the network, ensuring 100% data confidentiality and privacy."
      },
      {
        question: "Is there a file size limit for Adobe DNG files?",
        answer: "You can load DNG files up to 100MB each and upload up to 100 images per batch. Since processing runs locally in browser memory, performance depends on your device's RAM capacity."
      },
      {
        question: "Can I batch convert files and download them in a ZIP?",
        answer: "Yes! You can load dozens of DNG files, customize settings, and click convert. The engine schedules threads sequentially in a worker pool and bundles all completed files into a client-side generated ZIP archive instantly."
      }
    ],
    howTo: [
      "Drag and drop up to 100 Adobe DNG RAW images into the upload zone.",
      "Choose output format (WebP, JPG, or PNG) and adjust compression quality settings.",
      "Toggle metadata stripping if you want to remove camera EXIF headers.",
      "Click 'Start Conversion' and watch the processing queue progress.",
      "Click 'Download ZIP' to save all converted files instantly to your device."
    ],
    overview: "Adobe Digital Negative (.DNG) files contain raw sensor data, metadata headers, and multiple embedded preview images. While these files are perfect for professional post-processing, their massive sizes (typically 20MB to 80MB) make them impractical for web sharing, email attachments, or quick previews. Our tool enables you to convert DNG files to optimized web-ready images locally.",
    supportedCameras: [
      "iPhone Pro/Pro Max (Apple ProRAW DNG files)",
      "Google Pixel series RAW DNG captures",
      "Leica, Pentax, and Hasselblad cameras storing native DNG",
      "DJI Mavic, Phantom, and Inspire drone RAW files"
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
      "If a file fails, check if the raw DNG file is corrupted or contains no embedded preview data."
    ]
  }
};

export default dngManifest;
