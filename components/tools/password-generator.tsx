"use client";

import { useState, useCallback, useEffect } from "react";
import { Copy, Check, RefreshCw, ShieldCheck } from "lucide-react";

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const NUMS = "0123456789";
const SYMS = "!@#$%^&*()-_=+[]{}|;:,.<>?";
const AMBIGUOUS = /[0O1lI]/g;

function secureRandomInt(max: number): number {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let val = 0;
  do {
    crypto.getRandomValues(buf);
    val = buf[0];
  } while (val >= limit);
  return val % max;
}

export default function PasswordGeneratorTool() {
  const [length, setLength] = useState<number>(16);
  const [count, setCount] = useState<number>(1);
  const [useUpper, setUseUpper] = useState<boolean>(true);
  const [useLower, setUseLower] = useState<boolean>(true);
  const [useNums, setUseNums] = useState<boolean>(true);
  const [useSyms, setUseSyms] = useState<boolean>(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(false);

  const [passwords, setPasswords] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const generate = useCallback(() => {
    let pool = "";
    if (useUpper) pool += UPPER;
    if (useLower) pool += LOWER;
    if (useNums) pool += NUMS;
    if (useSyms) pool += SYMS;
    if (excludeAmbiguous) pool = pool.replace(AMBIGUOUS, "");
    if (!pool) pool = LOWER;

    const list: string[] = [];
    for (let c = 0; c < count; c++) {
      let pwd = "";
      for (let i = 0; i < length; i++) {
        pwd += pool[secureRandomInt(pool.length)];
      }
      list.push(pwd);
    }
    setPasswords(list);
    setCopiedIdx(null);
  }, [length, count, useUpper, useLower, useNums, useSyms, excludeAmbiguous]);

  useEffect(() => {
    const t = setTimeout(() => generate(), 0);
    return () => clearTimeout(t);
  }, [generate]);

  const poolSize =
    ((useUpper ? 26 : 0) +
      (useLower ? 26 : 0) +
      (useNums ? 10 : 0) +
      (useSyms ? SYMS.length : 0)) || 26;
  const entropyBits = Math.round(length * Math.log2(poolSize));
  const strengthLabel =
    entropyBits >= 80 ? "Very Strong" : entropyBits >= 60 ? "Strong" : entropyBits >= 40 ? "Moderate" : "Weak";

  return (
    <div className="space-y-6 font-mono text-xs">
      <div className="flex items-center gap-2 border border-black bg-secondary/50 px-3 py-2">
        <ShieldCheck size={15} className="text-green-700 shrink-0" />
        <span>
          Generated locally via Web Crypto API (<code>crypto.getRandomValues</code>). Passwords are never transmitted or logged.
        </span>
      </div>

      <div className="border border-black bg-background p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between mb-1">
              <span className="font-bold uppercase">Length</span>
              <span className="font-bold">{length} chars</span>
            </div>
            <input
              type="range"
              min={8}
              max={64}
              value={length}
              onChange={(e) => setLength(parseInt(e.target.value, 10))}
              className="w-full accent-black"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <span className="font-bold uppercase">Quantity</span>
              <span className="font-bold">{count}</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value, 10))}
              className="w-full accent-black"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-2 border-t border-black/15">
          {[
            { label: "Uppercase (A-Z)", val: useUpper, set: setUseUpper },
            { label: "Lowercase (a-z)", val: useLower, set: setUseLower },
            { label: "Numbers (0-9)", val: useNums, set: setUseNums },
            { label: "Symbols (!@#$)", val: useSyms, set: setUseSyms },
            { label: "Exclude Ambiguous (0O1lI)", val: excludeAmbiguous, set: setExcludeAmbiguous },
          ].map((opt) => (
            <label key={opt.label} className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={opt.val}
                onChange={(e) => opt.set(e.target.checked)}
                className="accent-black"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/15">
          <span>
            Estimated Entropy: <strong>{entropyBits} bits</strong> ({strengthLabel})
          </span>
          <button
            type="button"
            onClick={generate}
            className="border border-black bg-accent text-black font-bold uppercase px-4 py-2 inline-flex items-center gap-1.5 hover:bg-black hover:text-white"
          >
            <RefreshCw size={13} /> Regenerate
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {passwords.map((pwd, idx) => (
          <div
            key={`${idx}-${pwd}`}
            className="border border-black bg-background p-3 flex items-center justify-between gap-3"
          >
            <code className="text-sm font-bold break-all select-all">{pwd}</code>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(pwd);
                setCopiedIdx(idx);
                setTimeout(() => setCopiedIdx(null), 1500);
              }}
              className="border border-black bg-secondary px-3 py-1.5 text-[11px] font-bold uppercase shrink-0 inline-flex items-center gap-1 hover:bg-accent"
            >
              {copiedIdx === idx ? <Check size={12} /> : <Copy size={12} />}
              {copiedIdx === idx ? "Copied" : "Copy"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
