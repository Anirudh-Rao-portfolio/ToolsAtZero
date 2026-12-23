"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { downloadCanvasImage, wrapCanvasText } from "@/lib/document-tools/design/canvas-helpers";
import { INTERNATIONAL_CURRENCIES, formatMoney } from "@/lib/document-tools/design/currencies";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import type { LoadedImage } from "@/lib/document-tools/types";
import { Download, Upload, Copy } from "lucide-react";

type FormatKey = "square" | "portrait" | "story";
type TemplateKey = "product" | "sale" | "restaurant" | "service";

const FORMAT_DIMS: Record<FormatKey, { w: number; h: number; label: string }> = {
  square: { w: 1080, h: 1080, label: "Square (1080×1080)" },
  portrait: { w: 1080, h: 1350, label: "Portrait (1080×1350)" },
  story: { w: 1080, h: 1920, label: "Story (1080×1920)" },
};

const BRAND_PALETTES = [
  { name: "Neon Editorial", bg: "#FDFBF7", accent: "#E6FF00", text: "#000000" },
  { name: "Midnight Bold", bg: "#111827", accent: "#F59E0B", text: "#FFFFFF" },
  { name: "Fresh Mint", bg: "#ECFDF5", accent: "#10B981", text: "#064E3B" },
  { name: "Coral Pop", bg: "#FFF1F2", accent: "#F43F5E", text: "#1F2937" },
];

export default function InstagramPostGeneratorTool() {
  const [formatKey, setFormatKey] = useState<FormatKey>("square");
  const [template, setTemplate] = useState<TemplateKey>("product");
  const [brandName, setBrandName] = useState("ACME STUDIO");
  const [title, setTitle] = useState("Weekend Flash Sale");
  const [productName, setProductName] = useState("Minimalist Ceramic Mug");
  const [offerText, setOfferText] = useState("LIMITED TIME 30% OFF");
  const [currency, setCurrency] = useState("USD");
  const [price, setPrice] = useState(35);
  const [discountPrice, setDiscountPrice] = useState(24.5);

  const [bgColor, setBgColor] = useState("#FDFBF7");
  const [accentColor, setAccentColor] = useState("#E6FF00");
  const [textColor, setTextColor] = useState("#000000");
  const [fontFamily, setFontFamily] = useState("Inter, sans-serif");
  const [fontSizeScale, setFontSizeScale] = useState(1);
  const [textOffsetY, setTextOffsetY] = useState(0);

  const [productImg, setProductImg] = useState<LoadedImage | null>(null);
  const [logoImg, setLogoImg] = useState<LoadedImage | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => () => releaseLoadedImage(productImg), [productImg]);
  useEffect(() => () => releaseLoadedImage(logoImg), [logoImg]);

  const drawPoster = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = FORMAT_DIMS[formatKey];
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    // Template framing
    ctx.fillStyle = accentColor;
    if (template === "sale") {
      ctx.fillRect(0, 0, w, 120);
      ctx.fillRect(0, h - 100, w, 100);
    } else if (template === "restaurant") {
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 24;
      ctx.strokeRect(36, 36, w - 72, h - 72);
    } else if (template === "service") {
      ctx.fillRect(0, 0, 44, h);
    } else {
      ctx.fillRect(60, 60, w - 120, 16);
    }

    // Header brand + logo
    if (logoImg) {
      ctx.drawImage(logoImg.bitmap, 72, 100, 96, 96);
    }
    ctx.fillStyle = textColor;
    ctx.font = `bold ${Math.round(34 * fontSizeScale)}px ${fontFamily}`;
    ctx.fillText(brandName.toUpperCase(), logoImg ? 188 : 72, 160);

    // Offer badge
    if (offerText.trim()) {
      ctx.fillStyle = accentColor;
      ctx.fillRect(72, 220, Math.min(w - 144, offerText.length * 24 + 60), 64);
      ctx.fillStyle = "#000000";
      ctx.font = `bold ${Math.round(28 * fontSizeScale)}px ${fontFamily}`;
      ctx.fillText(offerText.toUpperCase(), 96, 262);
    }

    // Product image box
    const imgBoxY = 320;
    const imgBoxH = Math.round(h * 0.42);
    if (productImg) {
      const scale = Math.min((w - 160) / productImg.width, imgBoxH / productImg.height);
      const dw = Math.round(productImg.width * scale);
      const dh = Math.round(productImg.height * scale);
      ctx.drawImage(
        productImg.bitmap,
        Math.round((w - dw) / 2),
        imgBoxY + Math.round((imgBoxH - dh) / 2),
        dw,
        dh
      );
    } else {
      ctx.strokeStyle = textColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(80, imgBoxY, w - 160, imgBoxH);
      ctx.fillStyle = textColor;
      ctx.font = `bold 28px ${fontFamily}`;
      ctx.fillText("UPLOAD PRODUCT IMAGE", w / 2 - 170, imgBoxY + imgBoxH / 2);
    }

    // Text block
    const textBaseY = imgBoxY + imgBoxH + 80 + textOffsetY;
    ctx.fillStyle = textColor;
    ctx.font = `bold ${Math.round(56 * fontSizeScale)}px ${fontFamily}`;
    const nextY = wrapCanvasText(ctx, title, 72, textBaseY, w - 144, Math.round(64 * fontSizeScale), 2);

    ctx.font = `600 ${Math.round(36 * fontSizeScale)}px ${fontFamily}`;
    const priceY = wrapCanvasText(ctx, productName, 72, nextY + 12, w - 144, Math.round(44 * fontSizeScale), 2);

    // Price & Discount
    const discStr = formatMoney(discountPrice, currency);
    const origStr = formatMoney(price, currency);
    ctx.fillStyle = accentColor;
    ctx.fillRect(72, priceY + 16, 360, 82);
    ctx.fillStyle = "#000000";
    ctx.font = `bold ${Math.round(46 * fontSizeScale)}px ${fontFamily}`;
    ctx.fillText(discStr, 96, priceY + 72);

    if (price > discountPrice) {
      ctx.fillStyle = textColor;
      ctx.font = `500 ${Math.round(32 * fontSizeScale)}px ${fontFamily}`;
      ctx.fillText(origStr, 460, priceY + 68);
      const m = ctx.measureText(origStr);
      ctx.fillRect(456, priceY + 56, m.width + 8, 3);
    }
  }, [
    formatKey,
    template,
    bgColor,
    accentColor,
    textColor,
    fontFamily,
    fontSizeScale,
    textOffsetY,
    brandName,
    title,
    productName,
    offerText,
    currency,
    price,
    discountPrice,
    productImg,
    logoImg,
  ]);

  useEffect(() => {
    drawPoster();
  }, [drawPoster]);

  const handleUpload = async (target: "product" | "logo", e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const loaded = await loadImageFile(f, ["image/jpeg", "image/png", "image/webp"]);
    if (target === "product") {
      releaseLoadedImage(productImg);
      setProductImg(loaded);
    } else {
      releaseLoadedImage(logoImg);
      setLogoImg(loaded);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4 font-mono text-xs">
        <div className="border border-black bg-background p-3 space-y-2">
          <span className="block font-bold uppercase">Format & Template</span>
          <div className="grid grid-cols-3 gap-1.5 text-[10px]">
            {(Object.keys(FORMAT_DIMS) as FormatKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setFormatKey(k)}
                className={`border border-black py-1.5 font-bold uppercase ${
                  formatKey === k ? "bg-black text-white" : "bg-background"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-[10px]">
            {(["product", "sale", "restaurant", "service"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTemplate(t)}
                className={`border border-black py-1.5 font-bold uppercase ${
                  template === t ? "bg-accent text-black" : "bg-secondary/50"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="border border-black bg-background p-3 space-y-2.5">
          <span className="block font-bold uppercase">Content & Pricing</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="text" placeholder="Brand Name" value={brandName} onChange={(e) => setBrandName(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
            <input type="text" placeholder="Offer Badge" value={offerText} onChange={(e) => setOfferText(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
          </div>
          <input type="text" placeholder="Post Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-black px-2 py-1.5 bg-background" />
          <input type="text" placeholder="Product / Service Name" value={productName} onChange={(e) => setProductName(e.target.value)} className="w-full border border-black px-2 py-1.5 bg-background" />

          <div className="grid grid-cols-3 gap-2">
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="border border-black px-2 py-1.5 bg-background">
              {INTERNATIONAL_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
              ))}
            </select>
            <input type="number" step="0.01" placeholder="Price" value={price} onChange={(e) => setPrice(parseFloat(e.target.value) || 0)} className="border border-black px-2 py-1.5 bg-background" />
            <input type="number" step="0.01" placeholder="Discount" value={discountPrice} onChange={(e) => setDiscountPrice(parseFloat(e.target.value) || 0)} className="border border-black px-2 py-1.5 bg-background" />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <label className="border border-black bg-secondary px-2.5 py-1.5 text-[10px] font-bold uppercase cursor-pointer inline-flex items-center gap-1 hover:bg-accent">
              <Upload size={12} /> Product Image
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void handleUpload("product", e)} className="hidden" />
            </label>
            <label className="border border-black bg-secondary px-2.5 py-1.5 text-[10px] font-bold uppercase cursor-pointer inline-flex items-center gap-1 hover:bg-accent">
              <Upload size={12} /> Brand Logo
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void handleUpload("logo", e)} className="hidden" />
            </label>
          </div>
        </div>

        <div className="border border-black bg-background p-3 space-y-2.5">
          <span className="block font-bold uppercase">Colors & Typography</span>
          <div className="flex flex-wrap gap-1.5">
            {BRAND_PALETTES.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  setBgColor(p.bg);
                  setAccentColor(p.accent);
                  setTextColor(p.text);
                }}
                className="border border-black px-2 py-1 text-[10px] bg-secondary/50 hover:bg-accent"
              >
                {p.name}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1">BG <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-6 h-6 border border-black p-0" /></label>
            <label className="inline-flex items-center gap-1">Accent <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-6 h-6 border border-black p-0" /></label>
            <label className="inline-flex items-center gap-1">Text <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-6 h-6 border border-black p-0" /></label>
            <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} className="border border-black px-2 py-1 bg-background text-[11px]">
              <option value="Inter, sans-serif">Sans-Serif</option>
              <option value="Georgia, serif">Editorial Serif</option>
              <option value="monospace">Monospace</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3 text-[10px]">
            <label>Text Size ({fontSizeScale.toFixed(1)}×)
              <input type="range" min={0.7} max={1.4} step={0.1} value={fontSizeScale} onChange={(e) => setFontSizeScale(parseFloat(e.target.value))} className="w-full accent-black" />
            </label>
            <label>Vertical Offset ({textOffsetY}px)
              <input type="range" min={-80} max={80} step={5} value={textOffsetY} onChange={(e) => setTextOffsetY(parseInt(e.target.value, 10))} className="w-full accent-black" />
            </label>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 border border-black bg-background p-4 space-y-4">
        <div className="flex items-center justify-between font-mono text-xs border-b border-black/15 pb-2">
          <span className="font-bold uppercase">{FORMAT_DIMS[formatKey].label}</span>
          <button
            type="button"
            onClick={() => setTitle((t) => `${t} (Copy)`)}
            className="border border-black px-2 py-1 text-[10px] font-bold uppercase inline-flex items-center gap-1 hover:bg-secondary"
          >
            <Copy size={11} /> Duplicate Variant
          </button>
        </div>

        <div className="border border-black/20 bg-secondary/30 p-3 flex justify-center">
          <canvas ref={canvasRef} className="max-h-[460px] w-auto max-w-full border border-black/30" />
        </div>

        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() =>
              canvasRef.current &&
              void downloadCanvasImage(canvasRef.current, "image/png", `instagram-${formatKey}.png`)
            }
            className="border border-black bg-accent text-black font-bold uppercase py-2.5 flex items-center justify-center gap-1.5 hover:bg-black hover:text-white"
          >
            <Download size={14} /> Download PNG
          </button>
          <button
            type="button"
            onClick={() =>
              canvasRef.current &&
              void downloadCanvasImage(canvasRef.current, "image/jpeg", `instagram-${formatKey}.jpg`)
            }
            className="border border-black bg-black text-white font-bold uppercase py-2.5 flex items-center justify-center gap-1.5 hover:bg-accent hover:text-black"
          >
            <Download size={14} /> Download JPG
          </button>
        </div>
      </div>
    </div>
  );
}
