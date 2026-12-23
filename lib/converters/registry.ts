import arwManifest from "./manifests/arw";
import cr2Manifest from "./manifests/cr2";
import cr3Manifest from "./manifests/cr3";
import nefManifest from "./manifests/nef";
import dngManifest from "./manifests/dng";
import { ConverterManifest } from "./types";

export const MANIFESTS: Record<string, ConverterManifest> = {
  "arw-to-webp": arwManifest,
  "cr2-to-webp": cr2Manifest,
  "cr3-to-webp": cr3Manifest,
  "nef-to-webp": nefManifest,
  "dng-to-webp": dngManifest
};

export function getConverterBySlug(slug: string): ConverterManifest | undefined {
  return MANIFESTS[slug];
}

export function getAllConverters(): ConverterManifest[] {
  return Object.values(MANIFESTS);
}
