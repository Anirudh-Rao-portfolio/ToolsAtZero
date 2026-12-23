import { ConverterConfig } from "@/components/converter/types";

const cr3Config: ConverterConfig = {
  slug: "cr3-converter",
  title: "Canon RAW (CR3) Converter",
  description: "Batch convert Canon RAW (.CR3) images to WebP, JPG, and PNG formats locally in your browser.",
  pluginId: "canon-cr3-decoder",
  defaultOutput: "webp",
  supportedOutputs: ["webp", "jpg", "png"],
  capabilities: {
    quality: true,
    resize: true,
    metadata: true
  }
};

export default cr3Config;
