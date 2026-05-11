import { CostRange } from "./types";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRange(range: CostRange): string {
  if (range.low === range.high) return formatCurrency(range.low);
  return `${formatCurrency(range.low)} – ${formatCurrency(range.high)}`;
}

export function formatPayback(years: number | null): string {
  if (years === null) return "N/A";
  if (years < 1) return "< 1 year";
  if (years === 1) return "1 year";
  return `${years} years`;
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}
