export interface CurrencyOption {
  code: string;
  symbol: string;
  label: string;
}

export const INTERNATIONAL_CURRENCIES: CurrencyOption[] = [
  { code: "USD", symbol: "$", label: "USD ($) — US Dollar" },
  { code: "GBP", symbol: "£", label: "GBP (£) — British Pound" },
  { code: "EUR", symbol: "€", label: "EUR (€) — Euro" },
  { code: "CAD", symbol: "CA$", label: "CAD (CA$) — Canadian Dollar" },
  { code: "AUD", symbol: "A$", label: "AUD (A$) — Australian Dollar" },
  { code: "INR", symbol: "₹", label: "INR (₹) — Indian Rupee" },
  { code: "SGD", symbol: "S$", label: "SGD (S$) — Singapore Dollar" },
  { code: "NZD", symbol: "NZ$", label: "NZD (NZ$) — New Zealand Dollar" },
];

export function formatMoney(amount: number, currencyCode: string): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safe);
  } catch {
    const found = INTERNATIONAL_CURRENCIES.find((c) => c.code === currencyCode);
    return `${found?.symbol || "$"}${safe.toFixed(2)}`;
  }
}
