export const DEFAULT_CATEGORIES = [
  { name: "Food", color: "#f97316" },
  { name: "Transport", color: "#eab308" },
  { name: "Shopping", color: "#fb7185" },
  { name: "Entertainment", color: "#a3e635" },
  { name: "Health", color: "#22c55e" },
  { name: "Utilities", color: "#38bdf8" },
  { name: "Other", color: "#94a3b8" }
] as const;

export const INR_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});
