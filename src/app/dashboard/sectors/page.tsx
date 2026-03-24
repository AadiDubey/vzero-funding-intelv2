"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Section } from "@/components/ui/section";
import { SortableTable } from "@/components/ui/sortable-table";
import { CHART_COLORS, ChartTooltip } from "@/components/ui/chart-theme";
import dashboardData from "@/data/dashboard_aggregates.json";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/data";

export default function SectorsPage() {
  const markets = dashboardData.by_market.slice(0, 25).map((m: any) => ({
    ...m, total_funding: Number(m.total_funding), avg_funding: Number(m.avg_funding),
  }));

  const tableColumns = [
    { key: "market", label: "Market", render: (r: any) => <span className="font-medium text-surface-50">{r.market}</span>, sortValue: (r: any) => r.market },
    { key: "count", label: "Companies", align: "right" as const, render: (r: any) => <span className="text-surface-400">{formatNumber(r.count)}</span>, sortValue: (r: any) => r.count },
    { key: "total_funding", label: "Total Funding", align: "right" as const, render: (r: any) => <span className="text-surface-300">{formatCurrency(r.total_funding)}</span>, sortValue: (r: any) => r.total_funding },
    { key: "avg_funding", label: "Avg Funding", align: "right" as const, render: (r: any) => <span className="text-surface-400">{formatCurrency(r.avg_funding)}</span>, sortValue: (r: any) => r.avg_funding },
    { key: "success_rate", label: "Success Rate", align: "right" as const, render: (r: any) => (
      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${r.success_rate > 0.6 ? "bg-[#1D9E75]/10 text-[#1D9E75]" : r.success_rate > 0.4 ? "bg-[#D4A04A]/10 text-[#D4A04A]" : "bg-surface-400/10 text-surface-400"}`}>
        {formatPercent(r.success_rate)}
      </span>
    ), sortValue: (r: any) => r.success_rate },
    { key: "acquired", label: "Acquired", align: "right" as const, render: (r: any) => <span className="text-[#1D9E75]">{r.acquired}</span>, sortValue: (r: any) => r.acquired },
    { key: "closed", label: "Closed", align: "right" as const, render: (r: any) => <span className="text-surface-400">{r.closed}</span>, sortValue: (r: any) => r.closed },
  ];

  return (
    <div>
      <Section title="Sector Intelligence" subtitle="Which markets attract the most capital and produce the most exits">
        <SortableTable data={markets} columns={tableColumns} defaultSortKey="total_funding" />
      </Section>

      <Section title="Success Rate by Market" subtitle="Top 25 markets :higher is better">
        <div className="rounded-xl bg-[#141414] p-8">
          <div className="h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={markets} layout="vertical" margin={{ left: 120 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} horizontal={false} />
                <XAxis type="number" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} domain={[0, 1]} axisLine={{ stroke: CHART_COLORS.grid }} tickLine={false} />
                <YAxis type="category" dataKey="market" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} width={110} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(250,250,250,0.03)" }} />
                <Bar dataKey="success_rate" fill={CHART_COLORS.brand} name="Success Rate" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Section>
    </div>
  );
}
