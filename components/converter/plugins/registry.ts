export interface DecoderPluginMeta {
  id: string;
  name: string;
  inputExtensions: string[];
  supportedOutputs: string[];
  status: "active" | "soon";
  category: "raw" | "modern" | "traditional" | "vector";
  capabilities: {
    quality?: boolean;
    resize?: boolean;
    metadata?: boolean;
  };
}

export const DECODER_PLUGINS: Record<string, DecoderPluginMeta> = {
  // S1 Active RAW Converters
  "sony-decoder": {
    id: "sony-decoder",
    name: "Sony RAW (.ARW)",
    inputExtensions: [".arw"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "active",
    category: "raw",
    capabilities: { quality: true, resize: true, metadata: true }
  },
  "canon-cr2-decoder": {
    id: "canon-cr2-decoder",
    name: "Canon RAW (.CR2)",
    inputExtensions: [".cr2"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "active",
    category: "raw",
    capabilities: { quality: true, resize: true, metadata: true }
  },
  "canon-cr3-decoder": {
    id: "canon-cr3-decoder",
    name: "Canon RAW (.CR3)",
    inputExtensions: [".cr3"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "active",
    category: "raw",
    capabilities: { quality: true, resize: true, metadata: true }
  },
  "nikon-nef-decoder": {
    id: "nikon-nef-decoder",
    name: "Nikon RAW (.NEF)",
    inputExtensions: [".nef"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "active",
    category: "raw",
    capabilities: { quality: true, resize: true, metadata: true }
  },
  "adobe-dng-decoder": {
    id: "adobe-dng-decoder",
    name: "Adobe RAW (.DNG)",
    inputExtensions: [".dng"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "active",
    category: "raw",
    capabilities: { quality: true, resize: true, metadata: true }
  },

  // Coming Soon RAW Camera Formats
  "fuji-raf-decoder": {
    id: "fuji-raf-decoder",
    name: "Fujifilm RAW (.RAF)",
    inputExtensions: [".raf"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "soon",
    category: "raw",
    capabilities: {}
  },
  "panasonic-rw2-decoder": {
    id: "panasonic-rw2-decoder",
    name: "Panasonic RAW (.RW2)",
    inputExtensions: [".rw2"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "soon",
    category: "raw",
    capabilities: {}
  },
  "olympus-orf-decoder": {
    id: "olympus-orf-decoder",
    name: "Olympus RAW (.ORF)",
    inputExtensions: [".orf"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "soon",
    category: "raw",
    capabilities: {}
  },
  "pentax-pef-decoder": {
    id: "pentax-pef-decoder",
    name: "Pentax RAW (.PEF)",
    inputExtensions: [".pef"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "soon",
    category: "raw",
    capabilities: {}
  },
  "samsung-srw-decoder": {
    id: "samsung-srw-decoder",
    name: "Samsung RAW (.SRW)",
    inputExtensions: [".srw"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "soon",
    category: "raw",
    capabilities: {}
  },
  "hasselblad-3fr-decoder": {
    id: "hasselblad-3fr-decoder",
    name: "Hasselblad RAW (.3fr)",
    inputExtensions: [".3fr"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "soon",
    category: "raw",
    capabilities: {}
  },
  "sigma-x3f-decoder": {
    id: "sigma-x3f-decoder",
    name: "Sigma RAW (.X3F)",
    inputExtensions: [".x3f"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "soon",
    category: "raw",
    capabilities: {}
  },
  "kodak-kdc-decoder": {
    id: "kodak-kdc-decoder",
    name: "Kodak RAW (.KDC)",
    inputExtensions: [".kdc"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "soon",
    category: "raw",
    capabilities: {}
  },
  "minolta-mrw-decoder": {
    id: "minolta-mrw-decoder",
    name: "Minolta RAW (.MRW)",
    inputExtensions: [".mrw"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "soon",
    category: "raw",
    capabilities: {}
  },
  "leaf-mos-decoder": {
    id: "leaf-mos-decoder",
    name: "Leaf RAW (.MOS)",
    inputExtensions: [".mos"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "soon",
    category: "raw",
    capabilities: {}
  },

  // Modern / Traditional / Vector Category placeholders
  "heic-decoder": {
    id: "heic-decoder",
    name: "HEIC / HEIF",
    inputExtensions: [".heic", ".heif"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "soon",
    category: "modern",
    capabilities: {}
  },
  "avif-decoder": {
    id: "avif-decoder",
    name: "AVIF Image",
    inputExtensions: [".avif"],
    supportedOutputs: ["webp", "jpg", "png"],
    status: "soon",
    category: "modern",
    capabilities: {}
  },
  "jpg-traditional-decoder": {
    id: "jpg-traditional-decoder",
    name: "JPG / JPEG",
    inputExtensions: [".jpg", ".jpeg"],
    supportedOutputs: ["webp", "png", "gif"],
    status: "soon",
    category: "traditional",
    capabilities: {}
  },
  "svg-vector-decoder": {
    id: "svg-vector-decoder",
    name: "SVG Vector",
    inputExtensions: [".svg"],
    supportedOutputs: ["png", "pdf"],
    status: "soon",
    category: "vector",
    capabilities: {}
  }
};
