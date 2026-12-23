"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  downloadCanvasImage,
  downloadCanvasesAsPdf,
  generateQrCanvas,
} from "@/lib/document-tools/design/canvas-helpers";
import { INTERNATIONAL_CURRENCIES, formatMoney } from "@/lib/document-tools/design/currencies";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import type { LoadedImage } from "@/lib/document-tools/types";
import { Download, FileText, Plus, Trash2, Upload } from "lucide-react";

interface MenuItem {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  diet: "veg" | "non-veg" | "none";
}

export default function MenuGeneratorTool() {
  const [restaurantName, setRestaurantName] = useState("Harbor Bistro & Cafe");
  const [subtitle, setSubtitle] = useState("All-Day Kitchen · Fresh & Local");
  const [menuUrl, setMenuUrl] = useState("https://example.com/menu");
  const [currency, setCurrency] = useState("USD");
  const [template, setTemplate] = useState<"restaurant" | "cafe" | "digital">("restaurant");
  const [accentColor, setAccentColor] = useState("#E6FF00");
  const [logo, setLogo] = useState<LoadedImage | null>(null);

  const [items, setItems] = useState<MenuItem[]>([
    { id: "m1", category: "Starters", name: "Artisan Garlic Flatbread", description: "Wood-fired dough with roasted garlic & herbs", price: 9.5, diet: "veg" },
    { id: "m2", category: "Mains", name: "Grilled Herb Salmon", description: "Served with charred asparagus & lemon butter", price: 24, diet: "non-veg" },
    { id: "m3", category: "Beverages", name: "Cold Brew Tonic", description: "Single-origin espresso over citrus tonic", price: 6.5, diet: "veg" },
  ]);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => () => releaseLoadedImage(logo), [logo]);

  const drawMenu = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = 1240;
    const h = Math.max(1500, 420 + items.length * 115);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = template === "digital" ? "#111827" : template === "cafe" ? "#FAF5EF" : "#FDFBF7";
    ctx.fillRect(0, 0, w, h);

    const isDark = template === "digital";
    const fg = isDark ? "#FFFFFF" : "#000000";

    // Top banner
    ctx.fillStyle = isDark ? "#000000" : "#000000";
    ctx.fillRect(48, 48, w - 96, 170);
    if (logo) ctx.drawImage(logo.bitmap, 72, 73, 120, 120);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 46px Georgia, serif";
    ctx.fillText(restaurantName, logo ? 214 : 80, 126);
    ctx.fillStyle = accentColor;
    ctx.font = "bold 20px monospace";
    ctx.fillText(subtitle.toUpperCase(), logo ? 214 : 80, 170);

    if (menuUrl.trim()) {
      const qr = await generateQrCanvas(menuUrl, { size: 120 });
      ctx.drawImage(qr, w - 190, 73, 120, 120);
    }

    // Group by category
    const grouped = new Map<string, MenuItem[]>();
    items.forEach((it) => {
      const cat = it.category.trim() || "Menu";
      if (!grouped.has(cat)) grouped.set(cat, []);
      grouped.get(cat)!.push(it);
    });

    let y = 270;
    for (const [cat, catItems] of grouped.entries()) {
      ctx.fillStyle = accentColor;
      ctx.fillRect(60, y, w - 120, 46);
      ctx.fillStyle = "#000000";
      ctx.font = "bold 24px monospace";
      ctx.fillText(cat.toUpperCase(), 80, y + 31);
      y += 72;

      for (const it of catItems) {
        if (it.diet !== "none") {
          ctx.strokeStyle = it.diet === "veg" ? "#16A34A" : "#DC2626";
          ctx.lineWidth = 2.5;
          ctx.strokeRect(64, y - 16, 18, 18);
          ctx.fillStyle = it.diet === "veg" ? "#16A34A" : "#DC2626";
          ctx.beginPath();
          ctx.arc(73, y - 7, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = fg;
        ctx.font = "bold 26px Georgia, serif";
        ctx.fillText(it.name, it.diet === "none" ? 64 : 96, y);

        const priceStr = formatMoney(it.price, currency);
        ctx.font = "bold 24px monospace";
        const pw = ctx.measureText(priceStr).width;
        ctx.fillText(priceStr, w - 68 - pw, y);

        ctx.fillStyle = isDark ? "#D1D5DB" : "#555555";
        ctx.font = "19px Inter, sans-serif";
        ctx.fillText(it.description.slice(0, 82), it.diet === "none" ? 64 : 96, y + 32);

        y += 84;
      }
      y += 16;
    }
  }, [restaurantName, subtitle, menuUrl, currency, template, accentColor, logo, items]);

  useEffect(() => {
    void drawMenu();
  }, [drawMenu]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4 font-mono text-xs">
        <div className="border border-black bg-background p-3 space-y-2.5">
          <span className="block font-bold uppercase">Restaurant & Template</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="text" value={restaurantName} onChange={(e) => setRestaurantName(e.target.value)} placeholder="Restaurant Name" className="border border-black px-2 py-1.5 bg-background" />
            <input type="text" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Tagline" className="border border-black px-2 py-1.5 bg-background" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="url" value={menuUrl} onChange={(e) => setMenuUrl(e.target.value)} placeholder="QR Menu URL (optional)" className="border border-black px-2 py-1.5 bg-background" />
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="border border-black px-2 py-1.5 bg-background">
              {INTERNATIONAL_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["restaurant", "cafe", "digital"] as const).map((t) => (
              <button key={t} type="button" onClick={() => setTemplate(t)} className={`border border-black px-2.5 py-1 text-[10px] font-bold uppercase ${template === t ? "bg-black text-white" : "bg-background"}`}>
                {t}
              </button>
            ))}
            <label className="inline-flex items-center gap-1 ml-auto">
              Accent <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-6 h-6 border border-black p-0" />
            </label>
            <label className="border border-black bg-secondary px-2 py-1 text-[10px] font-bold uppercase cursor-pointer inline-flex items-center gap-1">
              <Upload size={11} /> Logo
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
          </div>
        </div>

        <div className="border border-black bg-background p-3 space-y-2.5">
          <span className="block font-bold uppercase">Menu Items ({items.length})</span>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {items.map((it) => (
              <div key={it.id} className="border border-black bg-secondary/40 p-2 space-y-1.5">
                <div className="grid grid-cols-12 gap-1.5 items-center">
                  <input type="text" value={it.name} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, name: e.target.value } : x)))} placeholder="Dish Name" className="col-span-6 border border-black px-2 py-1 bg-background" />
                  <input type="text" value={it.category} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, category: e.target.value } : x)))} placeholder="Category" className="col-span-5 border border-black px-2 py-1 bg-background" />
                  <button type="button" onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))} className="col-span-1 text-destructive flex justify-center">
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="grid grid-cols-12 gap-1.5">
                  <input type="text" value={it.description} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, description: e.target.value } : x)))} placeholder="Description" className="col-span-6 border border-black px-2 py-1 bg-background" />
                  <input type="number" step="0.01" value={it.price} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, price: parseFloat(e.target.value) || 0 } : x)))} placeholder="Price" className="col-span-3 border border-black px-2 py-1 bg-background" />
                  <select value={it.diet} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, diet: e.target.value as MenuItem["diet"] } : x)))} className="col-span-3 border border-black px-1 py-1 bg-background text-[10px]">
                    <option value="none">No Tag</option>
                    <option value="veg">Veg</option>
                    <option value="non-veg">Non-Veg</option>
                  </select>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setItems((prev) => [
                ...prev,
                { id: `m-${Date.now()}`, category: "Mains", name: "New Dish", description: "Freshly prepared", price: 14, diet: "none" },
              ])
            }
            className="w-full border border-black bg-secondary py-2 font-bold uppercase inline-flex items-center justify-center gap-1 hover:bg-accent"
          >
            <Plus size={13} /> Add Dish
          </button>
        </div>
      </div>

      <div className="lg:col-span-6 border border-black bg-background p-4 space-y-4">
        <span className="block font-mono text-xs font-bold uppercase border-b border-black/15 pb-2">
          Menu Preview (with QR Code)
        </span>
        <div className="border border-black/20 bg-secondary/30 p-3 flex justify-center">
          <canvas ref={canvasRef} className="max-h-[480px] w-auto max-w-full border border-black/30" />
        </div>
        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => canvasRef.current && void downloadCanvasImage(canvasRef.current, "image/png", "restaurant-menu.png")}
            className="border border-black bg-accent text-black font-bold uppercase py-2.5 flex items-center justify-center gap-1.5 hover:bg-black hover:text-white"
          >
            <Download size={14} /> Export PNG
          </button>
          <button
            type="button"
            onClick={() => canvasRef.current && void downloadCanvasesAsPdf([canvasRef.current], "restaurant-menu.pdf", "a4")}
            className="border border-black bg-black text-white font-bold uppercase py-2.5 flex items-center justify-center gap-1.5 hover:bg-accent hover:text-black"
          >
            <FileText size={14} /> Export PDF
          </button>
        </div>
      </div>
    </div>
  );
}
