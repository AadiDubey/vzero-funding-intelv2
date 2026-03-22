"use client";

import { formatCurrency, formatNumber } from "@/lib/data";

/*
 * CDS palette — monochromatic + surgical teal.
 * No rainbow. Cluster differentiation through opacity and value shifts.
 */
export const CHART_COLORS = {
  brand: "#1D9E75",
  brandMuted: "rgba(29, 158, 117, 0.5)",
  light: "#FAFAFA",
  lightMuted: "rgba(250, 250, 250, 0.4)",
  muted: "#525252",
  mutedLight: "#888888",
  warning: "#D4A04A",
  grid: "#1C1B1B",
  text: "#888888",
};

export const STATUS_COLORS: Record<string, string> = {
  operating: "#1D9E75",
  acquired: "#FAFAFA",
  closed: "#525252",
};

/* Monochromatic cluster palette — teal at varying opacity + white/gray */
export const CLUSTER_COLORS = [
  "#1D9E75",
  "rgba(29, 158, 117, 0.55)",
  "#FAFAFA",
  "rgba(250, 250, 250, 0.5)",
  "#888888",
  "rgba(29, 158, 117, 0.3)",
  "#525252",
];

export function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload) return null;
  return (
    <div
      className="rounded-lg bg-[#1C1B1B] px-4 py-3 text-xs shadow-xl"
      style={{ border: "1px solid rgba(61, 73, 67, 0.15)" }}
    >
      <p className="font-medium text-surface-50">{label}</p>
      {payload.map((entry: any, i: number) => (
        <p key={i} style={{ color: entry.color }} className="mt-1">
          {entry.name}:{" "}
          {typeof entry.value === "number" && entry.value > 10000
            ? formatCurrency(entry.value)
            : formatNumber(entry.value)}
        </p>
      ))}
    </div>
  );
}
