"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { downloadCanvasesAsPdf, wrapCanvasText } from "@/lib/document-tools/design/canvas-helpers";
import { INTERNATIONAL_CURRENCIES, formatMoney } from "@/lib/document-tools/design/currencies";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import type { LoadedImage } from "@/lib/document-tools/types";
import { FileText, Plus, Trash2, Upload } from "lucide-react";

interface LineItem {
  id: string;
  description: string;
  qty: number;
  unitPrice: number;
}

export default function InvoiceGeneratorTool() {
  const [businessName, setBusinessName] = useState("Northstar Consulting LLC");
  const [businessAddress, setBusinessAddress] = useState("100 Market St, San Francisco, CA 94105, USA");
  const [customerName, setCustomerName] = useState("Client Company Inc.");
  const [customerAddress, setCustomerAddress] = useState("250 Broadway, New York, NY 10007");
  const [invoiceNumber, setInvoiceNumber] = useState("INV-2026-001");
  const [invoiceDate, setInvoiceDate] = useState("2026-12-23");
  const [dueDate, setDueDate] = useState("2027-01-07");

  const [currency, setCurrency] = useState("USD");
  const [paperSize, setPaperSize] = useState<"letter" | "a4">("letter");
  const [taxLabel, setTaxLabel] = useState("Sales Tax");
  const [taxRate, setTaxRate] = useState<number>(8.5);
  const [discountPct, setDiscountPct] = useState<number>(0);
  const [paymentDetails, setPaymentDetails] = useState("ACH / Wire / Card · Net 15 Days");
  const [notes, setNotes] = useState("Thank you for your business.");
  const [logo, setLogo] = useState<LoadedImage | null>(null);

  const [items, setItems] = useState<LineItem[]>([
    { id: "i1", description: "Web Architecture & Consulting", qty: 10, unitPrice: 120 },
    { id: "i2", description: "SEO & Performance Audit", qty: 1, unitPrice: 450 },
  ]);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => () => releaseLoadedImage(logo), [logo]);

  const subtotal = items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
  const discountAmt = (subtotal * discountPct) / 100;
  const taxable = Math.max(0, subtotal - discountAmt);
  const taxAmt = taxLabel === "None" ? 0 : (taxable * taxRate) / 100;
  const total = taxable + taxAmt;

  const drawInvoice = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = 1240;
    const h = 1600;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);

    // Header bar
    ctx.fillStyle = "#000000";
    ctx.fillRect(60, 60, w - 120, 140);
    if (logo) ctx.drawImage(logo.bitmap, 84, 80, 100, 100);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 40px Inter, sans-serif";
    ctx.fillText("INVOICE", logo ? 204 : 88, 126);
    ctx.fillStyle = "#E6FF00";
    ctx.font = "bold 20px monospace";
    ctx.fillText(`#${invoiceNumber}`, logo ? 204 : 88, 166);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 24px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(businessName, w - 88, 118);
    ctx.font = "16px monospace";
    ctx.fillStyle = "#D1D5DB";
    ctx.fillText(businessAddress.slice(0, 56), w - 88, 154);
    ctx.textAlign = "left";

    // Bill To & Dates
    ctx.fillStyle = "#000000";
    ctx.font = "bold 18px monospace";
    ctx.fillText("BILL TO", 64, 255);
    ctx.font = "bold 24px Inter, sans-serif";
    ctx.fillText(customerName, 64, 290);
    ctx.font = "18px Inter, sans-serif";
    ctx.fillStyle = "#444444";
    wrapCanvasText(ctx, customerAddress, 64, 322, 520, 26, 3);

    ctx.fillStyle = "#000000";
    ctx.font = "18px monospace";
    ctx.fillText(`Invoice Date: ${invoiceDate}`, 780, 260);
    ctx.fillText(`Due Date:     ${dueDate}`, 780, 294);
    ctx.fillText(`Currency:     ${currency}`, 780, 328);

    // Table header
    let y = 410;
    ctx.fillStyle = "#E6FF00";
    ctx.fillRect(60, y, w - 120, 48);
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.strokeRect(60, y, w - 120, 48);

    ctx.fillStyle = "#000000";
    ctx.font = "bold 18px monospace";
    ctx.fillText("DESCRIPTION", 80, y + 31);
    ctx.fillText("QTY", 720, y + 31);
    ctx.fillText("UNIT PRICE", 840, y + 31);
    ctx.fillText("AMOUNT", 1040, y + 31);
    y += 64;

    items.forEach((it) => {
      ctx.strokeStyle = "#CCCCCC";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(60, y + 38);
      ctx.lineTo(w - 60, y + 38);
      ctx.stroke();

      ctx.fillStyle = "#000000";
      ctx.font = "20px Inter, sans-serif";
      ctx.fillText(it.description.slice(0, 46), 80, y + 20);
      ctx.font = "19px monospace";
      ctx.fillText(String(it.qty), 720, y + 20);
      ctx.fillText(formatMoney(it.unitPrice, currency), 840, y + 20);
      ctx.fillText(formatMoney(it.qty * it.unitPrice, currency), 1040, y + 20);
      y += 56;
    });

    // Totals
    const totY = Math.max(y + 40, 1020);
    ctx.fillStyle = "#F0EDE6";
    ctx.fillRect(720, totY, w - 780, 220);
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2;
    ctx.strokeRect(720, totY, w - 780, 220);

    ctx.fillStyle = "#000000";
    ctx.font = "20px monospace";
    ctx.fillText("Subtotal:", 745, totY + 42);
    ctx.fillText(formatMoney(subtotal, currency), 990, totY + 42);

    ctx.fillText(`Discount (${discountPct}%):`, 745, totY + 82);
    ctx.fillText(`-${formatMoney(discountAmt, currency)}`, 990, totY + 82);

    if (taxLabel !== "None") {
      ctx.fillText(`${taxLabel} (${taxRate}%):`, 745, totY + 122);
      ctx.fillText(formatMoney(taxAmt, currency), 990, totY + 122);
    }

    ctx.fillStyle = "#000000";
    ctx.fillRect(720, totY + 150, w - 780, 70);
    ctx.fillStyle = "#E6FF00";
    ctx.font = "bold 26px monospace";
    ctx.fillText("TOTAL:", 745, totY + 195);
    ctx.fillText(formatMoney(total, currency), 980, totY + 195);

    // Footer notes
    ctx.fillStyle = "#000000";
    ctx.font = "bold 18px monospace";
    ctx.fillText("PAYMENT DETAILS", 64, 1340);
    ctx.font = "18px Inter, sans-serif";
    ctx.fillStyle = "#444444";
    ctx.fillText(paymentDetails, 64, 1372);

    ctx.fillStyle = "#000000";
    ctx.font = "bold 18px monospace";
    ctx.fillText("NOTES", 64, 1430);
    ctx.font = "18px Inter, sans-serif";
    ctx.fillStyle = "#444444";
    wrapCanvasText(ctx, notes, 64, 1462, 1100, 26, 3);
  }, [
    logo,
    invoiceNumber,
    businessName,
    businessAddress,
    customerName,
    customerAddress,
    invoiceDate,
    dueDate,
    currency,
    items,
    subtotal,
    discountPct,
    discountAmt,
    taxLabel,
    taxRate,
    taxAmt,
    total,
    paymentDetails,
    notes,
  ]);

  useEffect(() => {
    drawInvoice();
  }, [drawInvoice]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-4 font-mono text-xs">
        <div className="border border-black bg-background p-3 space-y-2">
          <span className="block font-bold uppercase">Business & Client</span>
          <input type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Your Business Name" className="w-full border border-black px-2 py-1.5 bg-background" />
          <input type="text" value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} placeholder="Your Address" className="w-full border border-black px-2 py-1.5 bg-background" />
          <div className="grid grid-cols-2 gap-2">
            <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Client Name" className="border border-black px-2 py-1.5 bg-background" />
            <input type="text" value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} placeholder="Client Address" className="border border-black px-2 py-1.5 bg-background" />
          </div>
          <label className="border border-black bg-secondary px-2.5 py-1 text-[10px] font-bold uppercase cursor-pointer inline-flex items-center gap-1">
            <Upload size={11} /> Upload Logo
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

        <div className="border border-black bg-background p-3 space-y-2">
          <span className="block font-bold uppercase">Invoice Meta, Currency & Tax</span>
          <div className="grid grid-cols-3 gap-2">
            <input type="text" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="Invoice #" className="border border-black px-2 py-1.5 bg-background" />
            <input type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="border border-black px-2 py-1.5 bg-background">
              {INTERNATIONAL_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.code}</option>
              ))}
            </select>
            <select value={taxLabel} onChange={(e) => setTaxLabel(e.target.value)} className="border border-black px-2 py-1.5 bg-background">
              <option value="Sales Tax">Sales Tax</option>
              <option value="VAT">VAT</option>
              <option value="GST">GST</option>
              <option value="Tax">Tax</option>
              <option value="None">No Tax</option>
            </select>
            <input type="number" step="0.1" value={taxRate} onChange={(e) => setTaxRate(Math.max(0, parseFloat(e.target.value) || 0))} placeholder="Tax %" className="border border-black px-2 py-1.5 bg-background" />
            <input type="number" step="0.5" value={discountPct} onChange={(e) => setDiscountPct(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))} placeholder="Disc %" className="border border-black px-2 py-1.5 bg-background" />
          </div>
        </div>

        <div className="border border-black bg-background p-3 space-y-2">
          <span className="block font-bold uppercase">Line Items ({items.length})</span>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {items.map((it) => (
              <div key={it.id} className="grid grid-cols-12 gap-1.5 items-center">
                <input type="text" value={it.description} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, description: e.target.value } : x)))} placeholder="Description" className="col-span-6 border border-black px-2 py-1 bg-background" />
                <input type="number" min={1} value={it.qty} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, qty: Math.max(1, parseFloat(e.target.value) || 1) } : x)))} className="col-span-2 border border-black px-2 py-1 bg-background" />
                <input type="number" step="0.01" value={it.unitPrice} onChange={(e) => setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, unitPrice: parseFloat(e.target.value) || 0 } : x)))} className="col-span-3 border border-black px-2 py-1 bg-background" />
                <button type="button" onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))} className="col-span-1 text-destructive flex justify-center">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setItems((prev) => [...prev, { id: `i-${Date.now()}`, description: "Additional Service", qty: 1, unitPrice: 100 }])}
            className="w-full border border-black bg-secondary py-1.5 font-bold uppercase inline-flex items-center justify-center gap-1 hover:bg-accent"
          >
            <Plus size={13} /> Add Line Item
          </button>
        </div>

        <div className="border border-black bg-background p-3 space-y-2">
          <input type="text" value={paymentDetails} onChange={(e) => setPaymentDetails(e.target.value)} placeholder="Payment Details" className="w-full border border-black px-2 py-1.5 bg-background" />
          <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes" className="w-full border border-black px-2 py-1.5 bg-background" />
        </div>
      </div>

      <div className="lg:col-span-6 border border-black bg-background p-4 space-y-4">
        <div className="flex items-center justify-between font-mono text-xs border-b border-black/15 pb-2">
          <span className="font-bold uppercase">Invoice Preview · Total {formatMoney(total, currency)}</span>
          <select value={paperSize} onChange={(e) => setPaperSize(e.target.value as "letter" | "a4")} className="border border-black px-2 py-1 bg-background text-[11px]">
            <option value="letter">US Letter</option>
            <option value="a4">A4</option>
          </select>
        </div>
        <div className="border border-black/20 bg-secondary/30 p-3 flex justify-center">
          <canvas ref={canvasRef} className="max-h-[480px] w-auto max-w-full border border-black/30" />
        </div>
        <button
          type="button"
          onClick={() =>
            canvasRef.current &&
            void downloadCanvasesAsPdf([canvasRef.current], `${invoiceNumber || "invoice"}.pdf`, paperSize)
          }
          className="w-full border border-black bg-accent text-black font-mono text-xs font-bold uppercase py-3 px-4 flex items-center justify-center gap-2 hover:bg-black hover:text-white transition-colors"
        >
          <FileText size={15} /> Download Print-Ready PDF ({paperSize.toUpperCase()})
        </button>
        <p className="font-mono text-[10px] text-muted-foreground">
          Disclaimer: ToolsAtZero does not provide tax or legal advice. Verify tax labels, rates, and statutory invoice fields for your jurisdiction.
        </p>
      </div>
    </div>
  );
}
