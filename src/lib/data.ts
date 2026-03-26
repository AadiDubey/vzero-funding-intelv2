// Data loader: imports precomputed JSON from the Python pipeline
// These files live in src/data/ after running the notebook

import type {
  DashboardData,
  InsightsData,
  ClassificationMetrics,
  FeatureImportance,
  ClusterResult,
  AssociationRule,
} from "./types";

// Dashboard aggregates
export async function getDashboardData(): Promise<DashboardData> {
  const data = await import("@/data/dashboard_aggregates.json");
  return data.default as unknown as DashboardData;
}

// Classification metrics
export async function getClassificationData() {
  const data = await import("@/data/classification_metrics.json");
  return data.default;
}

// Cluster results
export async function getClusterData() {
  const data = await import("@/data/cluster_results.json");
  return data.default;
}

// Association rules
export async function getAssociationRules(): Promise<AssociationRule[]> {
  const data = await import("@/data/association_rules.json");
  return data.default as AssociationRule[];
}

// Prediction lookup
export async function getPredictionData() {
  const data = await import("@/data/prediction_lookup.json");
  return data.default;
}

// Formatting helpers
export function formatCurrency(value: number): string {
  if (value >= 1e12) return `$${(value / 1e12).toFixed(1)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`;
  if (value >= 1e3) return `$${(value / 1e3).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("en-US");
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}
