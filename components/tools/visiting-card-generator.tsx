"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  downloadCanvasImage,
  downloadCanvasesAsPdf,
  generateQrCanvas,
} from "@/lib/document-tools/design/canvas-helpers";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import type { LoadedImage } from "@/lib/document-tools/types";
import { Download, FileText, Upload } from "lucide-react";

const CARD_PRESETS = [
  { id: "us", label: "US Standard (3.5 × 2 in)", w: 1050, h: 600 },
  { id: "eu", label: "EU / UK (85 × 55 mm)", w: 1004, h: 650 },
  { id: "in", label: "India (90 × 54 mm)", w: 1063, h: 638 },
] as const;

export default function VisitingCardGeneratorTool() {
  const [presetId, setPresetId] = useState<"us" | "eu" | "in">("us");
  const [side, setSide] = useState<"front" | "back">("front");
  const [showSafeGuides, setShowSafeGuides] = useState<boolean>(true);

  const [name, setName] = useState("Jordan Taylor");
  const [designation, setDesignation] = useState("Principal Product Designer");
  const [company, setCompany] = useState("Northstar Studio");
  const [phone, setPhone] = useState("+1 (415) 555-0148");
  const [email, setEmail] = useState("jordan@example.com");
  const [website, setWebsite] = useState("https://example.com");
  const [address, setAddress] = useState("100 Market St, San Francisco, CA");

  const [bgColor, setBgColor] = useState("#FDFBF7");
  const [accentColor, setAccentColor] = useState("#E6FF00");
  const [textColor, setTextColor] = useState("#000000");
  const [fontFamily, setFontFamily] = useState("Inter, sans-serif");
  const [logo, setLogo] = useState<LoadedImage | null>(null);

  const frontRef = useRef<HTMLCanvasElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => () => releaseLoadedImage(logo), [logo]);

  const preset = CARD_PRESETS.find((p) => p.id === presetId) || CARD_PRESETS[0];

  const drawCards = useCallback(async () => {
    const fc = frontRef.current;
    const bc = backRef.current;
    if (!fc || !bc) return;
    const { w, h } = preset;

    // Front
    fc.width = w;
    fc.height = h;
    const fctx = fc.getContext("2d");
    if (fctx) {
      fctx.fillStyle = bgColor;
      fctx.fillRect(0, 0, w, h);
      fctx.fillStyle = accentColor;
      fctx.fillRect(0, 0, 28, h);

      if (logo) fctx.drawImage(logo.bitmap, 68, 56, 84, 84);
      fctx.fillStyle = textColor;
      fctx.font = `bold 24px monospace`;
      fctx.fillText(company.toUpperCase(), logo ? 172 : 68, 108);

      fctx.font = `bold 44px ${fontFamily}`;
      fctx.fillText(name, 68, 250);
      fctx.font = `600 24px ${fontFamily}`;
      fctx.fillText(designation, 68, 294);

      fctx.font = `20px monospace`;
      fctx.fillText(`${phone} · ${email}`, 68, 430);
      fctx.fillText(`${website} · ${address}`, 68, 470);

      if (showSafeGuides) {
        fctx.save();
        fctx.strokeStyle = "rgba(220, 38, 38, 0.5)";
        fctx.setLineDash([6, 6]);
        fctx.lineWidth = 2;
        fctx.strokeRect(36, 36, w - 72, h - 72);
        fctx.restore();
      }
    }

    // Back
    bc.width = w;
    bc.height = h;
    const bctx = bc.getContext("2d");
    if (bctx) {
      bctx.fillStyle = "#000000";
      bctx.fillRect(0, 0, w, h);

      bctx.fillStyle = accentColor;
      bctx.font = `bold 40px ${fontFamily}`;
      bctx.fillText(company.toUpperCase(), 72, h / 2 - 12);
      bctx.fillStyle = "#FFFFFF";
      bctx.font = `22px monospace`;
      bctx.fillText(website, 72, h / 2 + 34);

      const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nORG:${company}\nTITLE:${designation}\nTEL:${phone}\nEMAIL:${email}\nURL:${website}\nEND:VCARD`;
      const qr = await generateQrCanvas(vcard, { size: 220, darkColor: "#000000", lightColor: "#FFFFFF" });
      bctx.fillStyle = "#FFFFFF";
      bctx.fillRect(w - 292, Math.round((h - 240) / 2), 240, 240);
      bctx.drawImage(qr, w - 282, Math.round((h - 220) / 2), 220, 220);

      if (showSafeGuides) {
        bctx.save();
        bctx.strokeStyle = "rgba(230, 255, 0, 0.5)";
        bctx.setLineDash([6, 6]);
        bctx.lineWidth = 2;
        bctx.strokeRect(36, 36, w - 72, h - 72);
        bctx.restore();
      }
    }
  }, [preset, bgColor, accentColor, textColor, fontFamily, logo, company, name, designation, phone, email, website, address, showSafeGuides]);

  useEffect(() => {
    void drawCards();
  }, [drawCards]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 space-y-4 font-mono text-xs">
        <div className="border border-black bg-background p-3 space-y-2">
          <span className="block font-bold uppercase">Card Dimensions & Guides</span>
          <select value={presetId} onChange={(e) => setPresetId(e.target.value as "us" | "eu" | "in")} className="w-full border border-black px-2 py-1.5 bg-background">
            {CARD_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 cursor-pointer text-[11px]">
            <input type="checkbox" checked={showSafeGuides} onChange={(e) => setShowSafeGuides(e.target.checked)} className="accent-black" />
            <span>Show safe-margin & bleed preview guide</span>
          </label>
        </div>

        <div className="border border-black bg-background p-3 space-y-2">
          <span className="block font-bold uppercase">Contact Details</span>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="w-full border border-black px-2 py-1.5 bg-background" />
          <div className="grid grid-cols-2 gap-2">
            <input type="text" value={designation} onChange={(e) => setDesignation(e.target.value)} placeholder="Title / Role" className="border border-black px-2 py-1.5 bg-background" />
            <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company" className="border border-black px-2 py-1.5 bg-background" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" className="border border-black px-2 py-1.5 bg-background" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="border border-black px-2 py-1.5 bg-background" />
          </div>
          <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Website" className="w-full border border-black px-2 py-1.5 bg-background" />
          <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address" className="w-full border border-black px-2 py-1.5 bg-background" />
        </div>

        <div className="border border-black bg-background p-3 space-y-2">
          <span className="block font-bold uppercase">Style & Logo</span>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1">BG <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-6 h-6 border border-black p-0" /></label>
            <label className="inline-flex items-center gap-1">Accent <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-6 h-6 border border-black p-0" /></label>
            <label className="inline-flex items-center gap-1">Text <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-6 h-6 border border-black p-0" /></label>
            <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} className="border border-black px-2 py-1 bg-background">
              <option value="Inter, sans-serif">Sans</option>
              <option value="Georgia, serif">Serif</option>
              <option value="monospace">Mono</option>
            </select>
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
      </div>

      <div className="lg:col-span-7 border border-black bg-background p-4 space-y-4">
        <div className="flex items-center justify-between font-mono text-xs border-b border-black/15 pb-2">
          <span className="font-bold uppercase">Business Card Preview</span>
          <div className="flex border border-black text-[10px] font-bold uppercase">
            <button type="button" onClick={() => setSide("front")} className={`px-2.5 py-1 ${side === "front" ? "bg-black text-white" : "bg-background"}`}>Front</button>
            <button type="button" onClick={() => setSide("back")} className={`px-2.5 py-1 border-l border-black ${side === "back" ? "bg-black text-white" : "bg-background"}`}>Back (QR)</button>
          </div>
        </div>

        <div className="border border-black/20 bg-secondary/30 p-4 flex justify-center">
          <canvas ref={frontRef} className={`max-w-full h-auto border border-black/30 ${side === "front" ? "block" : "hidden"}`} />
          <canvas ref={backRef} className={`max-w-full h-auto border border-black/30 ${side === "back" ? "block" : "hidden"}`} />
        </div>

        <div className="grid grid-cols-3 gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => frontRef.current && void downloadCanvasImage(frontRef.current, "image/png", "business-card-front.png")}
            className="border border-black bg-accent text-black font-bold uppercase py-2.5 flex items-center justify-center gap-1 hover:bg-black hover:text-white"
          >
            <Download size={13} /> Front PNG
          </button>
          <button
            type="button"
            onClick={() => backRef.current && void downloadCanvasImage(backRef.current, "image/png", "business-card-back.png")}
            className="border border-black bg-background font-bold uppercase py-2.5 flex items-center justify-center gap-1 hover:bg-accent"
          >
            <Download size={13} /> Back PNG
          </button>
          <button
            type="button"
            onClick={() =>
              frontRef.current &&
              backRef.current &&
              void downloadCanvasesAsPdf([frontRef.current, backRef.current], "business-card-front-back.pdf", "fit")
            }
            className="border border-black bg-black text-white font-bold uppercase py-2.5 flex items-center justify-center gap-1 hover:bg-accent hover:text-black"
          >
            <FileText size={13} /> 2-Page PDF
          </button>
        </div>
      </div>
    </div>
  );
}
