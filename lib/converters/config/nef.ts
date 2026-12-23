import { ConverterConfig } from "@/components/converter/types";

const nefConfig: ConverterConfig = {
  slug: "nef-converter",
  title: "Nikon RAW (NEF) Converter",
  description: "Batch convert Nikon RAW (.NEF) images to WebP, JPG, and PNG formats locally in your browser.",
  pluginId: "nikon-nef-decoder",
  defaultOutput: "webp",
  supportedOutputs: ["webp", "jpg", "png"],
  capabilities: {
    quality: true,
    resize: true,
    metadata: true
  }
};

export default nefConfig;
