"use client";

import { useState } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { Section } from "@/components/ui/section";
import { KpiCard } from "@/components/ui/kpi-card";
import { SortableTable } from "@/components/ui/sortable-table";
import { CHART_COLORS, ChartTooltip } from "@/components/ui/chart-theme";
import { formatCurrency, formatNumber } from "@/lib/data";
import dbscanData from "@/data/dbscan_results.json";
import outlierData from "@/data/outliers.json";

const DBSCAN_COLORS = ["#1D9E75", "rgba(29,158,117,0.5)", "#FAFAFA", "rgba(250,250,250,0.5)", "#888", "#525252"];

const DbscanTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.[0]) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg bg-[#1C1B1B] px-4 py-3 text-xs shadow-xl" style={{ border: "1px solid rgba(61, 73, 67, 0.15)" }}>
      <p className="font-medium text-surface-50">{d.dbscan_cluster === -1 ? "Noise Point" : `Cluster ${d.dbscan_cluster}`}</p>
      <p className="mt-1 text-[#888]">Funding: {formatCurrency(d.funding_total_usd)}</p>
      <p className="text-[#888]">Rounds: {d.funding_rounds}</p>
    </div>
  );
};

export default function OutliersPage() {
  const dbscan = dbscanData as any;
  const outliers = outlierData as any;
  const hasData = dbscan.scatter_points?.length > 0;

  return (
    <div>
      <Section title="DBSCAN Clustering" subtitle="Density-based spatial clustering: finds clusters of arbitrary shape and identifies noise">
        <div className="max-w-3xl space-y-4 text-sm font-light leading-relaxed text-[#888] mb-8">
          <p>Unlike K-Means which forces every point into a cluster, <strong className="font-medium text-surface-50">DBSCAN</strong> identifies dense regions as clusters and labels sparse points as noise. This is useful for funding data because startups don&apos;t form neat spherical groups: there are dense cores of typical companies and scattered outliers.</p>
          <p>Parameters: <strong className="font-medium text-surface-50">eps={dbscan.eps}</strong> (neighborhood radius) and <strong className="font-medium text-surface-50">min_samples={dbscan.min_samples}</strong> (minimum points to form a cluster).</p>
        </div>

        {hasData ? (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 mb-8">
              <KpiCard label="Clusters Found" value={dbscan.n_clusters} />
              <KpiCard label="Noise Points" value={formatNumber(dbscan.n_noise)} subtitle={`${(dbscan.n_noise / dbscan.total_points * 100).toFixed(1)}% of data`} />
              <KpiCard label="Total Companies" value={formatNumber(dbscan.total_points)} />
              <KpiCard label="PCA Variance" value={`${((dbscan.pca_variance[0] + dbscan.pca_variance[1]) * 100).toFixed(1)}%`} subtitle="2 components" />
            </div>

            <div className="rounded-xl bg-[#141414] p-8 mb-8">
              <div className="h-[500px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                    <XAxis type="number" dataKey="pca_x" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} axisLine={{ stroke: CHART_COLORS.grid }} tickLine={false} />
                    <YAxis type="number" dataKey="pca_y" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<DbscanTooltip />} cursor={{ fill: "rgba(250,250,250,0.03)" }} />
                    <Scatter data={dbscan.scatter_points} fillOpacity={0.6}>
                      {dbscan.scatter_points.map((p: any, i: number) => (
                        <Cell key={i}
                          fill={p.dbscan_cluster === -1 ? "#333" : DBSCAN_COLORS[p.dbscan_cluster % DBSCAN_COLORS.length]}
                          r={p.dbscan_cluster === -1 ? 2 : 4}
                        />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 flex flex-wrap gap-4">
                {dbscan.cluster_profiles.map((c: any) => (
                  <div key={c.cluster_id} className="flex items-center gap-2 text-xs text-[#888]">
                    <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.cluster_id === -1 ? "#333" : DBSCAN_COLORS[c.cluster_id % DBSCAN_COLORS.length] }} />
                    {c.label} ({formatNumber(c.count)})
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-xl bg-[#141414] p-8 text-center">
            <p className="text-[#888]">Run the updated pipeline to generate DBSCAN results.</p>
          </div>
        )}
      </Section>

      <Section title="Outlier Detection" subtitle="Isolation Forest: anomalous companies that don't fit normal patterns">
        <div className="max-w-3xl text-sm font-light leading-relaxed text-[#888] mb-8">
          <p><strong className="font-medium text-surface-50">Isolation Forest</strong> detects outliers by randomly partitioning data. Anomalies are isolated in fewer splits than normal points. Contamination is set to {(outliers.contamination * 100).toFixed(0)}%: the expected proportion of outliers.</p>
        </div>

        {outliers.total_outliers > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 mb-8">
              <KpiCard label="Outliers Found" value={formatNumber(outliers.total_outliers)} />
              <KpiCard label="Outlier Avg Funding" value={formatCurrency(outliers.outlier_avg_funding)} />
              <KpiCard label="Normal Avg Funding" value={formatCurrency(outliers.normal_avg_funding)} />
              <KpiCard label="Ratio" value={`${(outliers.outlier_avg_funding / Math.max(outliers.normal_avg_funding, 1)).toFixed(1)}×`} subtitle="outlier vs normal" />
            </div>

            {/* Outliers by market */}
            <div className="grid gap-6 md:grid-cols-2 mb-8">
              <div className="rounded-xl bg-[#141414] p-6">
                <h4 className="text-xs font-medium uppercase tracking-[0.2em] text-surface-400 mb-4">Outliers by Status</h4>
                <div className="space-y-2">
                  {Object.entries(outliers.outliers_by_status).map(([status, count]: [string, any]) => (
                    <div key={status} className="flex justify-between text-sm">
                      <span className="text-surface-50 capitalize">{status}</span>
                      <span className="text-surface-400">{formatNumber(count)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-[#141414] p-6">
                <h4 className="text-xs font-medium uppercase tracking-[0.2em] text-surface-400 mb-4">Top Markets with Outliers</h4>
                <div className="space-y-2">
                  {Object.entries(outliers.outliers_by_market).slice(0, 8).map(([market, count]: [string, any]) => (
                    <div key={market} className="flex justify-between text-sm">
                      <span className="text-surface-50">{market}</span>
                      <span className="text-surface-400">{formatNumber(count)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Top outlier companies */}
            {outliers.top_outliers?.length > 0 && (
              <SortableTable
                data={outliers.top_outliers.slice(0, 20)}
                defaultSortKey="outlier_score"
                defaultSortDir="asc"
                columns={[
                  { key: "market", label: "Market", render: (r: any) => <span className="font-medium text-surface-50">{r.market}</span>, sortValue: (r: any) => r.market },
                  { key: "country_code", label: "Country", render: (r: any) => <span className="text-surface-400">{r.country_code}</span>, sortValue: (r: any) => r.country_code },
                  { key: "funding_total_usd", label: "Funding", align: "right" as const, render: (r: any) => <span className="text-surface-300">{formatCurrency(r.funding_total_usd)}</span>, sortValue: (r: any) => r.funding_total_usd },
                  { key: "funding_rounds", label: "Rounds", align: "right" as const, render: (r: any) => <span className="text-surface-400">{r.funding_rounds}</span>, sortValue: (r: any) => r.funding_rounds },
                  { key: "status", label: "Status", render: (r: any) => (
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${r.status === "acquired" ? "bg-[#1D9E75]/10 text-[#1D9E75]" : r.status === "closed" ? "bg-surface-400/10 text-surface-400" : "text-surface-400"}`}>{r.status}</span>
                  ), sortValue: (r: any) => r.status },
                  { key: "outlier_score", label: "Anomaly Score", align: "right" as const, render: (r: any) => <span className="text-[#D4A04A]">{r.outlier_score.toFixed(3)}</span>, sortValue: (r: any) => r.outlier_score },
                ]}
              />
            )}
          </>
        ) : (
          <div className="rounded-xl bg-[#141414] p-8 text-center">
            <p className="text-[#888]">Run the updated pipeline to generate outlier data.</p>
          </div>
        )}
      </Section>

      <Section title="DBSCAN vs K-Means">
        <div className="max-w-3xl space-y-4 text-sm font-light leading-relaxed text-[#888]">
          <p><strong className="font-medium text-surface-50">K-Means</strong> (used on the Clusters page) assigns every point to exactly one of K clusters. It assumes clusters are spherical and roughly equal-sized. Good for market segmentation where you want clean groups.</p>
          <p><strong className="font-medium text-surface-50">DBSCAN</strong> doesn&apos;t require a pre-set number of clusters. It finds clusters of any shape and explicitly labels noise. Good for anomaly detection: the noise points are the interesting ones.</p>
          <p><strong className="font-medium text-surface-50">Isolation Forest</strong> is a dedicated anomaly detection method. It builds random trees and measures how quickly each point gets isolated. Faster isolation = more anomalous. Unlike DBSCAN&apos;s noise label, it provides a continuous anomaly score.</p>
        </div>
      </Section>
    </div>
  );
}
