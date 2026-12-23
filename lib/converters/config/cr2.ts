import { ConverterConfig } from "@/components/converter/types";

const cr2Config: ConverterConfig = {
  slug: "cr2-converter",
  title: "Canon RAW (CR2) Converter",
  description: "Batch convert Canon RAW (.CR2) images to WebP, JPG, and PNG formats locally in your browser.",
  pluginId: "canon-cr2-decoder",
  defaultOutput: "webp",
  supportedOutputs: ["webp", "jpg", "png"],
  capabilities: {
    quality: true,
    resize: true,
    metadata: true
  }
};

export default cr2Config;
