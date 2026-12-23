import { ConverterConfig } from "@/components/converter/types";

export interface ConverterSEO {
  title: string;
  description: string;
  keywords: string[];
  faq: Array<{ question: string; answer: string }>;
  howTo: string[];
  overview: string;
  supportedCameras: string[];
  whyUse: string;
  features: string[];
  howItWorks: string;
  troubleshooting: string[];
}

export interface ConverterManifest extends ConverterConfig {
  category: "raw" | "modern" | "traditional" | "vector";
  seo: ConverterSEO;
}
