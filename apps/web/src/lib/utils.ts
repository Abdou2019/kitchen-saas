import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
}

/**
 * Like formatMoney, but for small per-unit amounts (cost per gram/ml) where
 * the standard 2-decimal currency format rounds to zero and makes bulk
 * ingredients (flour, sugar, etc.) look free. Amounts >= 0.1 format exactly
 * like formatMoney; smaller amounts get enough extra decimal places to stay
 * non-zero and keep ~2 significant figures.
 */
export function formatUnitCost(amount: number, currency: string): string {
  const abs = Math.abs(amount);
  if (abs === 0 || abs >= 0.1) return formatMoney(amount, currency);
  const decimals = Math.min(6, Math.ceil(-Math.log10(abs)) + 2);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}
