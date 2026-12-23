"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  downloadCanvasImage,
  downloadCanvasesAsPdf,
  generateQrCanvas,
  wrapCanvasText,
} from "@/lib/document-tools/design/canvas-helpers";
import { INTERNATIONAL_CURRENCIES, formatMoney } from "@/lib/document-tools/design/currencies";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import type { LoadedImage } from "@/lib/document-tools/types";
import { Download, FileText, Plus, Trash2, Upload } from "lucide-react";

interface CatalogProduct {
  id: string;
  name: string;
  code: string;
  description: string;
  price: number;
  discountPrice: number;
  image: LoadedImage | null;
}

export default function WhatsappCatalogGeneratorTool() {
  const [businessName, setBusinessName] = useState("Northside Roasters");
  const [phone, setPhone] = useState("+15550192834");
  const [website, setWebsite] = useState("https://example.com");
  const [currency, setCurrency] = useState("USD");
  const [bgColor, setBgColor] = useState("#FDFBF7");
  const [accentColor, setAccentColor] = useState("#E6FF00");
  const [layoutMode, setLayoutMode] = useState<"single" | "grid">("single");
  const [logo, setLogo] = useState<LoadedImage | null>(null);

  const [products, setProducts] = useState<CatalogProduct[]>([
    {
      id: "p1",
      name: "Artisan Espresso Blend",
      code: "SKU-101",
      description: "250g whole bean dark roast with cocoa notes.",
      price: 22,
      discountPrice: 18,
      image: null,
    },
  ]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const productsRef = useRef<CatalogProduct[]>([]);

  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  useEffect(() => () => releaseLoadedImage(logo), [logo]);
  useEffect(() => {
    return () => productsRef.current.forEach((p) => releaseLoadedImage(p.image));
  }, []);

  const renderCatalogCanvas = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const w = 1080;
    const h = layoutMode === "single" ? 1080 : 1440;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    // Header
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, 140);
    if (logo) {
      ctx.drawImage(logo.bitmap, 40, 26, 88, 88);
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 40px Inter, sans-serif";
    ctx.fillText(businessName.toUpperCase(), logo ? 148 : 44, 72);
    ctx.font = "22px monospace";
    ctx.fillStyle = accentColor;
    ctx.fillText(`WhatsApp: ${phone} · ${website}`, logo ? 148 : 44, 112);

    const waUrl = `https://wa.me/${phone.replace(/[^\d]/g, "")}`;
    const qrCanvas = await generateQrCanvas(waUrl, { size: 110 });
    ctx.drawImage(qrCanvas, w - 135, 15, 110, 110);

    if (layoutMode === "single") {
      const p = products[0];
      if (!p) return;
      if (p.image) {
        const s = Math.min((w - 160) / p.image.width, 460 / p.image.height);
        const dw = Math.round(p.image.width * s);
        const dh = Math.round(p.image.height * s);
        ctx.drawImage(p.image.bitmap, Math.round((w - dw) / 2), 180 + Math.round((460 - dh) / 2), dw, dh);
      } else {
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 3;
        ctx.strokeRect(80, 180, w - 160, 460);
      }

      ctx.fillStyle = accentColor;
      ctx.fillRect(80, 680, 220, 42);
      ctx.fillStyle = "#000000";
      ctx.font = "bold 22px monospace";
      ctx.fillText(p.code, 96, 708);

      ctx.font = "bold 46px Inter, sans-serif";
      const nextY = wrapCanvasText(ctx, p.name, 80, 780, w - 160, 54, 2);
      ctx.font = "28px Inter, sans-serif";
      ctx.fillStyle = "#333333";
      const priceY = wrapCanvasText(ctx, p.description, 80, nextY + 8, w - 160, 36, 2);

      ctx.fillStyle = "#000000";
      ctx.font = "bold 48px monospace";
      ctx.fillText(formatMoney(p.discountPrice, currency), 80, priceY + 60);
      if (p.price > p.discountPrice) {
        ctx.fillStyle = "#777777";
        ctx.font = "30px monospace";
        ctx.fillText(formatMoney(p.price, currency), 360, priceY + 58);
      }
    } else {
      const cols = 2;
      const pad = 48;
      const gap = 32;
      const cardW = (w - pad * 2 - gap) / cols;
      const cardH = 380;

      products.slice(0, 6).forEach((p, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = pad + col * (cardW + gap);
        const y = 180 + row * (cardH + gap);

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(x, y, cardW, cardH);
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, cardW, cardH);

        if (p.image) {
          const s = Math.min((cardW - 32) / p.image.width, 190 / p.image.height);
          const dw = Math.round(p.image.width * s);
          const dh = Math.round(p.image.height * s);
          ctx.drawImage(p.image.bitmap, x + Math.round((cardW - dw) / 2), y + 16, dw, dh);
        }

        ctx.fillStyle = "#000000";
        ctx.font = "bold 24px Inter, sans-serif";
        ctx.fillText(p.name.slice(0, 26), x + 20, y + 245);
        ctx.font = "18px monospace";
        ctx.fillStyle = "#555555";
        ctx.fillText(p.code, x + 20, y + 275);
        ctx.fillStyle = "#000000";
        ctx.font = "bold 28px monospace";
        ctx.fillText(formatMoney(p.discountPrice, currency), x + 20, y + 335);
      });
    }
  }, [bgColor, accentColor, businessName, phone, website, logo, layoutMode, products, currency]);

  useEffect(() => {
    void renderCatalogCanvas();
  }, [renderCatalogCanvas]);

  const handleProductImage = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const loaded = await loadImageFile(f, ["image/jpeg", "image/png", "image/webp"]);
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          releaseLoadedImage(p.image);
          return { ...p, image: loaded };
        }
        return p;
      })
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4 font-mono text-xs">
        <div className="border border-black bg-background p-3 space-y-2.5">
          <span className="block font-bold uppercase">Business & WhatsApp Link</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="text" placeholder="Business Name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
            <input type="tel" placeholder="WhatsApp Number" value={phone} onChange={(e) => setPhone(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="text" placeholder="Website" value={website} onChange={(e) => setWebsite(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="border border-black px-2 py-1.5 bg-background">
              {INTERNATIONAL_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <label className="border border-black bg-secondary px-2.5 py-1 text-[10px] font-bold uppercase cursor-pointer inline-flex items-center gap-1">
              <Upload size={11} /> Business Logo
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const l = await loadImageFile(f, ["image/png", "image/jpeg", "image/webp"]);
                  releaseLoadedImage(logo);
                  setLogo(l);
                }}
                className="hidden"
              />
            </label>
            <label className="inline-flex items-center gap-1">BG <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-5 h-5 border border-black p-0" /></label>
            <label className="inline-flex items-center gap-1">Accent <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-5 h-5 border border-black p-0" /></label>
          </div>
        </div>

        <div className="border border-black bg-background p-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold uppercase">Products ({products.length})</span>
            <div className="flex gap-1.5">
              <button type="button" onClick={() => setLayoutMode("single")} className={`border border-black px-2 py-1 text-[10px] font-bold uppercase ${layoutMode === "single" ? "bg-black text-white" : "bg-background"}`}>Single Card</button>
              <button type="button" onClick={() => setLayoutMode("grid")} className={`border border-black px-2 py-1 text-[10px] font-bold uppercase ${layoutMode === "grid" ? "bg-black text-white" : "bg-background"}`}>Catalog Grid</button>
            </div>
          </div>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {products.map((p, idx) => (
              <div key={p.id} className="border border-black bg-secondary/40 p-2.5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-[11px]">Item #{idx + 1}</span>
                  {products.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        releaseLoadedImage(p.image);
                        setProducts((prev) => prev.filter((item) => item.id !== p.id));
                      }}
                      className="text-destructive"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input type="text" value={p.name} onChange={(e) => setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)))} placeholder="Product Name" className="border border-black px-2 py-1 bg-background" />
                  <input type="text" value={p.code} onChange={(e) => setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, code: e.target.value } : x)))} placeholder="SKU / Code" className="border border-black px-2 py-1 bg-background" />
                </div>
                <input type="text" value={p.description} onChange={(e) => setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, description: e.target.value } : x)))} placeholder="Description" className="w-full border border-black px-2 py-1 bg-background" />
                <div className="grid grid-cols-3 gap-2 items-center">
                  <input type="number" step="0.01" value={p.price} onChange={(e) => setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, price: parseFloat(e.target.value) || 0 } : x)))} placeholder="Price" className="border border-black px-2 py-1 bg-background" />
                  <input type="number" step="0.01" value={p.discountPrice} onChange={(e) => setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, discountPrice: parseFloat(e.target.value) || 0 } : x)))} placeholder="Sale Price" className="border border-black px-2 py-1 bg-background" />
                  <label className="border border-black bg-background px-2 py-1 text-[10px] font-bold uppercase text-center cursor-pointer hover:bg-accent">
                    {p.image ? "Change Photo" : "Add Photo"}
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void handleProductImage(p.id, e)} className="hidden" />
                  </label>
                </div>
              </div>
            ))}
          </div>

          {products.length < 6 && (
            <button
              type="button"
              onClick={() => {
                setLayoutMode("grid");
                setProducts((prev) => [
                  ...prev,
                  {
                    id: `p-${Date.now()}`,
                    name: `Product ${prev.length + 1}`,
                    code: `SKU-10${prev.length + 1}`,
                    description: "Short product description",
                    price: 25,
                    discountPrice: 20,
                    image: null,
                  },
                ]);
              }}
              className="w-full border border-black bg-secondary py-2 font-bold uppercase inline-flex items-center justify-center gap-1 hover:bg-accent"
            >
              <Plus size={13} /> Add Product
            </button>
          )}
        </div>
      </div>

      <div className="lg:col-span-6 border border-black bg-background p-4 space-y-4">
        <span className="block font-mono text-xs font-bold uppercase border-b border-black/15 pb-2">
          Catalog Preview (with WhatsApp QR)
        </span>
        <div className="border border-black/20 bg-secondary/30 p-3 flex justify-center">
          <canvas ref={canvasRef} className="max-h-[460px] w-auto max-w-full border border-black/30" />
        </div>
        <div className="grid grid-cols-3 gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => canvasRef.current && void downloadCanvasImage(canvasRef.current, "image/png", "whatsapp-catalog.png")}
            className="border border-black bg-accent text-black font-bold uppercase py-2.5 flex items-center justify-center gap-1 hover:bg-black hover:text-white"
          >
            <Download size={13} /> PNG
          </button>
          <button
            type="button"
            onClick={() => canvasRef.current && void downloadCanvasImage(canvasRef.current, "image/jpeg", "whatsapp-catalog.jpg")}
            className="border border-black bg-background font-bold uppercase py-2.5 flex items-center justify-center gap-1 hover:bg-accent"
          >
            <Download size={13} /> JPG
          </button>
          <button
            type="button"
            onClick={() => canvasRef.current && void downloadCanvasesAsPdf([canvasRef.current], "whatsapp-catalog.pdf", "a4")}
            className="border border-black bg-black text-white font-bold uppercase py-2.5 flex items-center justify-center gap-1 hover:bg-accent hover:text-black"
          >
            <FileText size={13} /> PDF
          </button>
        </div>
      </div>
    </div>
  );
}
