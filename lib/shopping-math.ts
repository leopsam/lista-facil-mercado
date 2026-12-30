export function parseNumber(value: string): number {
  const normalized = value.trim().replace(/^R\$\s*/, "");
  const number = Number(normalized.includes(",") ? normalized.replace(/\./g, "").replace(",", ".") : normalized);
  return Number.isFinite(number) ? Math.max(0, number) : 0;
}

export function packageTotal(weightKg: number, pricePerKg: number, labelPrice: string): number {
  const total = labelPrice.trim() !== "" ? parseNumber(labelPrice) : weightKg * pricePerKg;
  return Math.round((total + Number.EPSILON) * 100) / 100;
}

export function totalWeight(weighings: readonly { weightKg: number }[]): number {
  return Math.round(weighings.reduce((sum, weighing) => sum + weighing.weightKg, 0) * 1000) / 1000;
}

export function totalPackages(weighings: readonly { totalPrice: number }[]): number {
  return weighings.reduce((sum, weighing) => sum + Math.round(weighing.totalPrice * 100), 0) / 100;
}
