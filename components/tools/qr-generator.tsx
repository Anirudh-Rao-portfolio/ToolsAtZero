"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  downloadCanvasImage,
  generateQrCanvas,
  generateQrSvgString,
} from "@/lib/document-tools/design/canvas-helpers";
import { loadImageFile, releaseLoadedImage } from "@/lib/document-tools/image/image-loader";
import { triggerBlobDownload } from "@/lib/document-tools/image/image-export";
import type { LoadedImage } from "@/lib/document-tools/types";
import { Download, Upload } from "lucide-react";

type QrType = "url" | "text" | "email" | "phone" | "sms" | "wifi" | "vcard";

export default function QrGeneratorTool() {
  const [qrType, setQrType] = useState<QrType>("url");
  const [url, setUrl] = useState("https://toolsatzero.com");
  const [text, setText] = useState("Hello from ToolsAtZero");
  const [email, setEmail] = useState("hello@example.com");
  const [subject, setSubject] = useState("");
  const [phone, setPhone] = useState("+15551234567");
  const [smsBody, setSmsBody] = useState("");
  const [wifiSsid, setWifiSsid] = useState("MyNetwork");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiEnc, setWifiEnc] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [vName, setVName] = useState("Alex Morgan");
  const [vOrg, setVOrg] = useState("Acme Studio");
  const [vPhone, setVPhone] = useState("+15551234567");
  const [vEmail, setVEmail] = useState("alex@example.com");

  const [darkColor, setDarkColor] = useState("#000000");
  const [lightColor, setLightColor] = useState("#FFFFFF");
  const [ecLevel, setEcLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [logo, setLogo] = useState<LoadedImage | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    return () => releaseLoadedImage(logo);
  }, [logo]);

  const buildPayload = useCallback((): string => {
    switch (qrType) {
      case "url":
        return url.trim() || "https://toolsatzero.com";
      case "text":
        return text || " ";
      case "email":
        return `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
      case "phone":
        return `tel:${phone}`;
      case "sms":
        return `SMSTO:${phone}:${smsBody}`;
      case "wifi":
        return `WIFI:T:${wifiEnc};S:${wifiSsid};P:${wifiPass};;`;
      case "vcard":
        return `BEGIN:VCARD\nVERSION:3.0\nFN:${vName}\nORG:${vOrg}\nTEL:${vPhone}\nEMAIL:${vEmail}\nEND:VCARD`;
    }
  }, [qrType, url, text, email, subject, phone, smsBody, wifiEnc, wifiSsid, wifiPass, vName, vOrg, vPhone, vEmail]);

  const renderPreview = useCallback(async () => {
    const target = previewCanvasRef.current;
    if (!target) return;
    const payload = buildPayload();
    const effectiveEc = logo ? "H" : ecLevel;
    const qrCanvas = await generateQrCanvas(payload, {
      size: 512,
      darkColor,
      lightColor,
      errorCorrectionLevel: effectiveEc,
    });
    target.width = qrCanvas.width;
    target.height = qrCanvas.height;
    const ctx = target.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(qrCanvas, 0, 0);

    if (logo) {
      const box = Math.round(target.width * 0.22);
      const x = Math.round((target.width - box) / 2);
      const y = Math.round((target.height - box) / 2);
      ctx.fillStyle = lightColor;
      ctx.fillRect(x - 6, y - 6, box + 12, box + 12);
      ctx.drawImage(logo.bitmap, x, y, box, box);
    }
  }, [buildPayload, darkColor, lightColor, ecLevel, logo]);

  useEffect(() => {
    void renderPreview();
  }, [renderPreview]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const loaded = await loadImageFile(f, ["image/png", "image/jpeg", "image/webp"]);
    releaseLoadedImage(logo);
    setLogo(loaded);
  };

  const handleExportSvg = async () => {
    const svg = await generateQrSvgString(buildPayload(), {
      darkColor,
      lightColor,
      errorCorrectionLevel: logo ? "H" : ecLevel,
    });
    triggerBlobDownload(new Blob([svg], { type: "image/svg+xml" }), `qrcode-${qrType}.svg`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-4">
        <div className="border border-black bg-background p-3 space-y-3 font-mono text-xs">
          <span className="block font-bold uppercase">QR Type</span>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 text-[11px]">
            {(["url", "text", "email", "phone", "sms", "wifi", "vcard"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setQrType(t)}
                className={`border border-black py-1.5 uppercase font-bold ${
                  qrType === t ? "bg-black text-white" : "bg-background hover:bg-secondary"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="border border-black bg-background p-4 space-y-3 font-mono text-xs">
          {qrType === "url" && (
            <div>
              <label className="block text-[10px] uppercase text-muted-foreground mb-1">Website URL</label>
              <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} className="w-full border border-black px-2.5 py-1.5 bg-background" />
            </div>
          )}
          {qrType === "text" && (
            <div>
              <label className="block text-[10px] uppercase text-muted-foreground mb-1">Plain Text</label>
              <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} className="w-full border border-black px-2.5 py-1.5 bg-background" />
            </div>
          )}
          {qrType === "email" && (
            <div className="space-y-2">
              <input type="email" placeholder="Recipient email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-black px-2.5 py-1.5 bg-background" />
              <input type="text" placeholder="Subject (optional)" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full border border-black px-2.5 py-1.5 bg-background" />
            </div>
          )}
          {(qrType === "phone" || qrType === "sms") && (
            <div className="space-y-2">
              <input type="tel" placeholder="Phone number (+1...)" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border border-black px-2.5 py-1.5 bg-background" />
              {qrType === "sms" && (
                <input type="text" placeholder="SMS message" value={smsBody} onChange={(e) => setSmsBody(e.target.value)} className="w-full border border-black px-2.5 py-1.5 bg-background" />
              )}
            </div>
          )}
          {qrType === "wifi" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input type="text" placeholder="Network SSID" value={wifiSsid} onChange={(e) => setWifiSsid(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
              <input type="text" placeholder="Password" value={wifiPass} onChange={(e) => setWifiPass(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
              <select value={wifiEnc} onChange={(e) => setWifiEnc(e.target.value as "WPA" | "WEP" | "nopass")} className="border border-black px-2 py-1.5 bg-background">
                <option value="WPA">WPA/WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">No Password</option>
              </select>
            </div>
          )}
          {qrType === "vcard" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input type="text" placeholder="Full Name" value={vName} onChange={(e) => setVName(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
              <input type="text" placeholder="Company" value={vOrg} onChange={(e) => setVOrg(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
              <input type="tel" placeholder="Phone" value={vPhone} onChange={(e) => setVPhone(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
              <input type="email" placeholder="Email" value={vEmail} onChange={(e) => setVEmail(e.target.value)} className="border border-black px-2 py-1.5 bg-background" />
            </div>
          )}
        </div>

        <div className="border border-black bg-background p-4 space-y-3 font-mono text-xs">
          <span className="block font-bold uppercase">Design & Error Correction</span>
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-1.5">
              <span>Foreground</span>
              <input type="color" value={darkColor} onChange={(e) => setDarkColor(e.target.value)} className="w-6 h-6 border border-black p-0 cursor-pointer" />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span>Background</span>
              <input type="color" value={lightColor} onChange={(e) => setLightColor(e.target.value)} className="w-6 h-6 border border-black p-0 cursor-pointer" />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span>ECC</span>
              <select value={ecLevel} onChange={(e) => setEcLevel(e.target.value as "L" | "M" | "Q" | "H")} className="border border-black px-2 py-1 bg-background">
                <option value="L">L (7%)</option>
                <option value="M">M (15%)</option>
                <option value="Q">Q (25%)</option>
                <option value="H">H (30%)</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-black/15">
            <label className="border border-black bg-secondary px-3 py-1.5 text-[11px] font-bold uppercase cursor-pointer inline-flex items-center gap-1.5 hover:bg-accent">
              <Upload size={12} /> {logo ? "Change Center Logo" : "Add Center Logo (Optional)"}
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => void handleLogoUpload(e)} className="hidden" />
            </label>
            {logo && (
              <button
                type="button"
                onClick={() => {
                  releaseLoadedImage(logo);
                  setLogo(null);
                }}
                className="text-[11px] underline text-destructive"
              >
                Remove Logo
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 border border-black bg-background p-4 space-y-4">
        <span className="block font-mono text-xs font-bold uppercase border-b border-black/15 pb-2">
          Live QR Preview
        </span>
        <div className="border border-black/20 bg-secondary/30 p-4 flex justify-center">
          <canvas ref={previewCanvasRef} className="w-64 h-64 border border-black/20" />
        </div>
        <div className="grid grid-cols-3 gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() =>
              previewCanvasRef.current &&
              void downloadCanvasImage(previewCanvasRef.current, "image/png", `qrcode-${qrType}.png`)
            }
            className="border border-black bg-accent text-black font-bold uppercase py-2.5 flex items-center justify-center gap-1 hover:bg-black hover:text-white"
          >
            <Download size={13} /> PNG
          </button>
          <button
            type="button"
            onClick={() =>
              previewCanvasRef.current &&
              void downloadCanvasImage(previewCanvasRef.current, "image/jpeg", `qrcode-${qrType}.jpg`)
            }
            className="border border-black bg-background font-bold uppercase py-2.5 flex items-center justify-center gap-1 hover:bg-accent"
          >
            <Download size={13} /> JPG
          </button>
          <button
            type="button"
            onClick={() => void handleExportSvg()}
            className="border border-black bg-black text-white font-bold uppercase py-2.5 flex items-center justify-center gap-1 hover:bg-accent hover:text-black"
          >
            <Download size={13} /> SVG
          </button>
        </div>
      </div>
    </div>
  );
}
