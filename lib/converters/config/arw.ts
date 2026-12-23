import { ConverterConfig } from "@/components/converter/types";

const arwConfig: ConverterConfig = {
  slug: "arw-converter",
  title: "Sony RAW (ARW) Converter",
  description: "Batch convert Sony RAW (.ARW) images to WebP, JPG, and PNG formats locally in your browser.",
  pluginId: "sony-decoder",
  defaultOutput: "webp",
  supportedOutputs: ["webp", "jpg", "png"],
  capabilities: {
    quality: true,
    resize: true,
    metadata: true
  }
};

export default arwConfig;
