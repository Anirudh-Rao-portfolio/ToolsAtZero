"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { downloadCanvasImage, downloadCanvasesAsPdf } from "@/lib/document-tools/design/canvas-helpers";
import { INTERNATIONAL_CURRENCIES, formatMoney } from "@/lib/document-tools/design/currencies";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import type { LoadedImage } from "@/lib/document-tools/types";
import { Download, FileText, Plus, Trash2, Upload } from "lucide-react";

interface PriceRow {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  discountPrice: number;
}

export default function PriceListMakerTool() {
  const [businessName, setBusinessName] = useState("Apex Digital Studio");
  const [currency, setCurrency] = useState("USD");
  const [template, setTemplate] = useState<"editorial" | "modern" | "minimal">("editorial");
  const [accentColor, setAccentColor] = useState("#E6FF00");
  const [logo, setLogo] = useState<LoadedImage | null>(null);

  const [rows, setRows] = useState<PriceRow[]>([
    { id: "r1", category: "Design", name: "Brand Identity Kit", description: "Logo, palette & typography guide", price: 450, discountPrice: 390 },
    { id: "r2", category: "Web", name: "Landing Page Build", description: "Responsive Next.js marketing page", price: 800, discountPrice: 699 },
    { id: "r3", category: "Support", name: "Monthly Maintenance", description: "Updates, backups & speed audit", price: 150, discountPrice: 120 },
  ]);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => () => releaseLoadedImage(logo), [logo]);

  const drawPriceList = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = 1240;
    const h = Math.max(1200, 380 + rows.length * 105);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = template === "minimal" ? "#FFFFFF" : "#FDFBF7";
    ctx.fillRect(0, 0, w, h);

    // Header
    ctx.fillStyle = template === "modern" ? "#111827" : "#000000";
    ctx.fillRect(0, 0, w, 190);
    if (logo) ctx.drawImage(logo.bitmap, 60, 45, 100, 100);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 48px Inter, sans-serif";
    ctx.fillText(businessName.toUpperCase(), logo ? 184 : 64, 96);

    ctx.fillStyle = accentColor;
    ctx.font = "bold 24px monospace";
    ctx.fillText("OFFICIAL PRICE LIST", logo ? 184 : 64, 144);

    // Table Header
    let y = 240;
    ctx.fillStyle = accentColor;
    ctx.fillRect(60, y, w - 120, 56);
    ctx.fillStyle = "#000000";
    ctx.font = "bold 20px monospace";
    ctx.fillText("ITEM / SERVICE", 84, y + 36);
    ctx.fillText("CATEGORY", 610, y + 36);
    ctx.fillText("PRICE", 830, y + 36);
    ctx.fillText("OFFER", 1020, y + 36);
    y += 74;

    rows.forEach((r, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? "#FFFFFF" : "#F0EDE6";
      ctx.fillRect(60, y, w - 120, 88);
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 2;
      ctx.strokeRect(60, y, w - 120, 88);

      ctx.fillStyle = "#000000";
      ctx.font = "bold 24px Inter, sans-serif";
      ctx.fillText(r.name.slice(0, 34), 84, y + 36);
      ctx.fillStyle = "#555555";
      ctx.font = "18px Inter, sans-serif";
      ctx.fillText(r.description.slice(0, 48), 84, y + 66);

      ctx.fillStyle = "#000000";
      ctx.font = "bold 18px monospace";
      ctx.fillText(r.category.toUpperCase().slice(0, 14), 610, y + 50);

      ctx.fillStyle = r.price > r.discountPrice ? "#777777" : "#000000";
      ctx.font = "20px monospace";
      ctx.fillText(formatMoney(r.price, currency), 830, y + 50);

      ctx.fillStyle = "#000000";
      ctx.font = "bold 24px monospace";
      ctx.fillText(formatMoney(r.discountPrice, currency), 1020, y + 50);

      y += 98;
    });
  }, [businessName, currency, template, accentColor, logo, rows]);

  useEffect(() => {
    drawPriceList();
  }, [drawPriceList]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4 font-mono text-xs">
        <div className="border border-black bg-background p-3 space-y-2.5">
          <span className="block font-bold uppercase">Business & Currency</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Business Name" className="border border-black px-2 py-1.5 bg-background" />
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="border border-black px-2 py-1.5 bg-background">
              {INTERNATIONAL_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["editorial", "modern", "minimal"] as const).map((t) => (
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
          <span className="block font-bold uppercase">Items ({rows.length})</span>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {rows.map((r) => (
              <div key={r.id} className="border border-black bg-secondary/40 p-2 space-y-1.5">
                <div className="grid grid-cols-12 gap-1.5 items-center">
                  <input type="text" value={r.name} onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, name: e.target.value } : x)))} placeholder="Item Name" className="col-span-6 border border-black px-2 py-1 bg-background" />
                  <input type="text" value={r.category} onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, category: e.target.value } : x)))} placeholder="Category" className="col-span-5 border border-black px-2 py-1 bg-background" />
                  <button type="button" onClick={() => setRows((prev) => prev.filter((x) => x.id !== r.id))} className="col-span-1 text-destructive flex justify-center">
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="grid grid-cols-12 gap-1.5">
                  <input type="text" value={r.description} onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, description: e.target.value } : x)))} placeholder="Description" className="col-span-6 border border-black px-2 py-1 bg-background" />
                  <input type="number" step="0.01" value={r.price} onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, price: parseFloat(e.target.value) || 0 } : x)))} placeholder="Price" className="col-span-3 border border-black px-2 py-1 bg-background" />
                  <input type="number" step="0.01" value={r.discountPrice} onChange={(e) => setRows((prev) => prev.map((x) => (x.id === r.id ? { ...x, discountPrice: parseFloat(e.target.value) || 0 } : x)))} placeholder="Sale" className="col-span-3 border border-black px-2 py-1 bg-background" />
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setRows((prev) => [
                ...prev,
                { id: `r-${Date.now()}`, category: "General", name: "New Item", description: "Item details", price: 50, discountPrice: 45 },
              ])
            }
            className="w-full border border-black bg-secondary py-2 font-bold uppercase inline-flex items-center justify-center gap-1 hover:bg-accent"
          >
            <Plus size={13} /> Add Row
          </button>
        </div>
      </div>

      <div className="lg:col-span-6 border border-black bg-background p-4 space-y-4">
        <span className="block font-mono text-xs font-bold uppercase border-b border-black/15 pb-2">
          Price List Preview
        </span>
        <div className="border border-black/20 bg-secondary/30 p-3 flex justify-center">
          <canvas ref={canvasRef} className="max-h-[480px] w-auto max-w-full border border-black/30" />
        </div>
        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => canvasRef.current && void downloadCanvasImage(canvasRef.current, "image/png", "price-list.png")}
            className="border border-black bg-accent text-black font-bold uppercase py-2.5 flex items-center justify-center gap-1.5 hover:bg-black hover:text-white"
          >
            <Download size={14} /> Export PNG
          </button>
          <button
            type="button"
            onClick={() => canvasRef.current && void downloadCanvasesAsPdf([canvasRef.current], "price-list.pdf", "a4")}
            className="border border-black bg-black text-white font-bold uppercase py-2.5 flex items-center justify-center gap-1.5 hover:bg-accent hover:text-black"
          >
            <FileText size={14} /> Export PDF
          </button>
        </div>
      </div>
    </div>
  );
}
