import { ConverterConfig } from "@/components/converter/types";

const dngConfig: ConverterConfig = {
  slug: "dng-converter",
  title: "Adobe RAW (DNG) Converter",
  description: "Batch convert Adobe Digital Negative (.DNG) images to WebP, JPG, and PNG formats locally in your browser.",
  pluginId: "adobe-dng-decoder",
  defaultOutput: "webp",
  supportedOutputs: ["webp", "jpg", "png"],
  capabilities: {
    quality: true,
    resize: true,
    metadata: true
  }
};

export default dngConfig;
