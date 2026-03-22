"use client";

import { useState, useRef, useEffect } from "react";
import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { Section } from "@/components/ui/section";
import { CHART_COLORS, CLUSTER_COLORS } from "@/components/ui/chart-theme";
import clusterData from "@/data/cluster_results.json";
import { formatCurrency, formatPercent } from "@/lib/data";

const CLUSTER_NAMES: Record<number, { name: string; desc: string }> = {
  0: { name: "Infrastructure & Deep Tech", desc: "Markets like Analytics, Security, and Semiconductors. Highest success rate (14.5%) — companies here tend to get acquired because they build critical infrastructure that larger players need." },
  1: { name: "Consumer & Social", desc: "The largest cluster — Social Media, Music, SaaS, Apps. Lower average funding and success rates. High competition, many entrants, winner-take-all dynamics." },
  2: { name: "Core Tech Heavyweights", desc: "Fewer but massive markets: Software, Biotechnology, Mobile, E-Commerce. High funding, moderate success. These are the flagship VC categories." },
  3: { name: "Capital-Intensive Giants", desc: "Technology, Online Shopping, Cloud Data Services. By far the highest average funding ($79M) — these markets require massive capital to compete at scale." },
  4: { name: "Traditional Sectors", desc: "Health & Wellness, Education, Finance, Manufacturing. Moderate funding but the lowest success rates and fewest rounds. Slower adoption of venture models." },
};

const ClusterTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.[0]) return null;
  const d = payload[0].payload;
  const label = CLUSTER_NAMES[d.cluster]?.name || `Cluster ${d.cluster}`;
  return (
    <div className="rounded-lg bg-[#1C1B1B] px-4 py-3 text-xs shadow-xl" style={{ border: "1px solid rgba(61, 73, 67, 0.15)" }}>
      <p className="font-medium text-surface-50">{d.market}</p>
      <p className="mt-1 text-[#1D9E75]">{label}</p>
      <p className="mt-1 text-[#888]">Companies: {d.count}</p>
      <p className="text-[#888]">Avg Funding: {formatCurrency(d.avg_funding)}</p>
      <p className="text-[#888]">Success Rate: {formatPercent(d.success_rate)}</p>
    </div>
  );
};

export default function ClustersPage() {
  const { clusters, scatter_points, pca_variance } = clusterData as any;
  const [activeCluster, setActiveCluster] = useState<number | null>(null);
  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const activeMeta = activeCluster !== null ? CLUSTER_NAMES[activeCluster] : null;
  const activeData = activeCluster !== null ? clusters.find((c: any) => c.cluster_id === activeCluster) : null;

  // Scroll to matching card when selecting from chart
  // useEffect(() => {
  //   if (activeCluster !== null && cardRefs.current[activeCluster]) {
  //     cardRefs.current[activeCluster]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  //   }
  // }, [activeCluster]);

  return (
    <div>
      <Section title="Market Clusters" subtitle="How 190 startup markets group together based on funding behavior">
        <div className="max-w-3xl space-y-4 text-sm font-light leading-relaxed text-[#888] mb-10">
          <p>K-Means clustering groups markets by their funding characteristics. The scatter plot uses <strong className="font-medium text-surface-50">PCA</strong> to compress multiple dimensions into two axes. <strong className="font-medium text-surface-50">PC1</strong> (horizontal) captures funding volume — markets on the right raise more capital. <strong className="font-medium text-surface-50">PC2</strong> (vertical) captures success rate and round depth. Together they explain {((pca_variance[0] + pca_variance[1]) * 100).toFixed(1)}% of the total variation.</p>
          <p className="text-[#555]">Click a cluster in the legend or on any dot to explore it.</p>
        </div>

        {/* Chart + Detail Panel */}
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="rounded-xl bg-[#141414] p-8">
            <div className="h-[500px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} />
                  <XAxis type="number" dataKey="pca_x" name="PC1" tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                    label={{ value: `PC1 — Funding Volume (${(pca_variance[0] * 100).toFixed(1)}%)`, fill: CHART_COLORS.text, fontSize: 11, position: "bottom", offset: 0 }}
                    axisLine={{ stroke: CHART_COLORS.grid }} tickLine={false} />
                  <YAxis type="number" dataKey="pca_y" name="PC2" tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                    label={{ value: `PC2 — Success & Depth (${(pca_variance[1] * 100).toFixed(1)}%)`, fill: CHART_COLORS.text, fontSize: 11, angle: -90, position: "left" }}
                    axisLine={false} tickLine={false} />
                  <Tooltip content={<ClusterTooltip />} />
                  <Scatter
                    data={scatter_points}
                    onClick={(data: any) => {
                      if (data?.payload?.cluster !== undefined) {
                        setActiveCluster((prev) => prev === data.payload.cluster ? null : data.payload.cluster);
                      }
                    }}
                    cursor="pointer"
                  >
                    {scatter_points.map((point: any, i: number) => {
                      const isActive = activeCluster === null || point.cluster === activeCluster;
                      return (
                        <Cell
                          key={i}
                          fill={CLUSTER_COLORS[point.cluster % CLUSTER_COLORS.length]}
                          fillOpacity={isActive ? 0.9 : 0.08}
                          r={Math.max(4, Math.min(14, Math.sqrt(point.count) * 0.9))}
                        />
                      );
                    })}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            {/* Legend as clickable chips */}
            <div className="mt-6 flex flex-wrap gap-3">
              {clusters.map((c: any) => {
                const isActive = activeCluster === null || activeCluster === c.cluster_id;
                const meta = CLUSTER_NAMES[c.cluster_id];
                return (
                  <button
                    key={c.cluster_id}
                    onClick={() => setActiveCluster((prev) => prev === c.cluster_id ? null : c.cluster_id)}
                    className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs transition-all duration-200 ${
                      activeCluster === c.cluster_id
                        ? "bg-[#1C1B1B] text-[#FAFAFA]"
                        : isActive
                          ? "text-[#888] hover:text-[#FAFAFA]"
                          : "text-[#333]"
                    }`}
                  >
                    <div className="h-2 w-2 rounded-full" style={{
                      backgroundColor: CLUSTER_COLORS[c.cluster_id % CLUSTER_COLORS.length],
                      opacity: isActive ? 1 : 0.2,
                    }} />
                    {meta?.name || `Cluster ${c.cluster_id}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detail panel */}
          <div className="rounded-xl bg-[#141414] p-6 flex flex-col justify-center min-h-[400px]">
            {activeData && activeMeta ? (
              <div>
                <div className="flex items-center gap-3">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: CLUSTER_COLORS[activeCluster! % CLUSTER_COLORS.length] }} />
                  <h3 className="text-base font-medium text-[#FAFAFA]">{activeMeta.name}</h3>
                </div>
                <p className="mt-1 text-xs text-[#888]">{activeData.count} markets</p>
                <p className="mt-4 text-sm font-light leading-relaxed text-[#888]">{activeMeta.desc}</p>
                <div className="mt-6 grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <p className="text-[#555]">Avg Funding</p>
                    <p className="mt-1 font-medium text-[#FAFAFA]">{formatCurrency(activeData.avg_funding)}</p>
                  </div>
                  <div>
                    <p className="text-[#555]">Success Rate</p>
                    <p className="mt-1 font-medium text-[#FAFAFA]">{formatPercent(activeData.success_rate)}</p>
                  </div>
                  <div>
                    <p className="text-[#555]">Avg Rounds</p>
                    <p className="mt-1 font-medium text-[#FAFAFA]">{activeData.avg_rounds.toFixed(1)}</p>
                  </div>
                </div>
                <div className="mt-6">
                  <p className="text-xs text-[#555]">Example Markets</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {activeData.markets.slice(0, 8).map((m: string) => (
                      <span key={m} className="rounded-full bg-[#1C1B1B] px-2.5 py-0.5 text-xs text-[#888]">{m}</span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => setActiveCluster(null)}
                  className="mt-6 text-xs text-[#555] hover:text-[#888] transition-colors"
                >
                  Clear selection
                </button>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-sm text-[#555]">Select a cluster to explore</p>
                <p className="mt-2 text-xs text-[#333]">Click a dot or legend item</p>
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* Cards section — still there, linked */}
      <Section title="Cluster Profiles" subtitle="All clusters at a glance">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {clusters.map((c: any) => {
            const meta = CLUSTER_NAMES[c.cluster_id];
            const isHighlighted = activeCluster === c.cluster_id;
            return (
              <div
                key={c.cluster_id}
                ref={(el) => { cardRefs.current[c.cluster_id] = el; }}
                onClick={() => setActiveCluster((prev) => prev === c.cluster_id ? null : c.cluster_id)}
                className={`cursor-pointer rounded-xl bg-[#141414] p-6 transition-all duration-300 ${
                  isHighlighted ? "ring-1 ring-[#1D9E75]/30" : activeCluster !== null ? "opacity-40" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: CLUSTER_COLORS[c.cluster_id % CLUSTER_COLORS.length] }} />
                  <h3 className="text-sm font-medium text-surface-50">{meta?.name || `Cluster ${c.cluster_id}`}</h3>
                </div>
                <p className="mt-1 text-xs text-[#888]">{c.count} markets</p>
                {meta?.desc && (
                  <p className="mt-3 text-xs font-light leading-relaxed text-[#888]">{meta.desc}</p>
                )}
                <div className="mt-5 grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <p className="text-[#555]">Avg Funding</p>
                    <p className="mt-1 font-medium text-surface-50">{formatCurrency(c.avg_funding)}</p>
                  </div>
                  <div>
                    <p className="text-[#555]">Success Rate</p>
                    <p className="mt-1 font-medium text-surface-50">{formatPercent(c.success_rate)}</p>
                  </div>
                  <div>
                    <p className="text-[#555]">Avg Rounds</p>
                    <p className="mt-1 font-medium text-surface-50">{c.avg_rounds.toFixed(1)}</p>
                  </div>
                </div>
                <div className="mt-5">
                  <p className="text-xs text-[#555]">Example Markets</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {c.markets.slice(0, 6).map((m: string) => (
                      <span key={m} className="rounded-full bg-[#1C1B1B] px-2.5 py-0.5 text-xs text-[#888]">{m}</span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
