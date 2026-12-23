export interface CategoryMeta {
  key: string;
  name: string;
  description: string;
  slug: string;
}

export const CATEGORIES: Record<string, CategoryMeta> = {
  raw: {
    key: "raw",
    name: "RAW Camera Converters",
    description: "Convert proprietary raw manufacturer camera files directly in your browser.",
    slug: "tools/image-tools/raw"
  },
  modern: {
    key: "modern",
    name: "Modern Image Converters",
    description: "Convert next-generation web image formats locally.",
    slug: "tools/image-tools/modern"
  },
  traditional: {
    key: "traditional",
    name: "Traditional Image Converters",
    description: "Resize, compress, and convert traditional image formats locally.",
    slug: "tools/image-tools/traditional"
  },
  vector: {
    key: "vector",
    name: "Vector Tool Suite",
    description: "Render and rasterize vector files locally.",
    slug: "tools/image-tools/vector"
  }
};
