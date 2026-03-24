"use client";

import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";
import { Section } from "@/components/ui/section";
import { KpiCard } from "@/components/ui/kpi-card";
import { CHART_COLORS, STATUS_COLORS, ChartTooltip } from "@/components/ui/chart-theme";
import dashboardData from "@/data/dashboard_aggregates.json";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/data";

export default function DashboardPage() {
  const { overview, by_market, by_year, by_stage, funding_distribution } = dashboardData;

  const topMarkets = by_market.slice(0, 15).map((m: any) => ({
    ...m, total_funding: Number(m.total_funding),
  }));

  const yearData = by_year.map((y: any) => ({
    ...y, year: String(y.founded_year), total_funding: Number(y.total_funding),
  }));

  const statusData = [
    { name: "Operating", value: overview.total_operating, color: STATUS_COLORS.operating },
    { name: "Acquired", value: overview.total_acquired, color: STATUS_COLORS.acquired },
    { name: "Closed", value: overview.total_closed, color: STATUS_COLORS.closed },
  ];

  return (
    <div>
      <Section title="Ecosystem Overview" subtitle="Global startup funding landscape at a glance">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard label="Total Companies" value={formatNumber(overview.total_companies)} />
          <KpiCard label="Total Funding" value={formatCurrency(overview.total_funding)} />
          <KpiCard label="Success Rate" value={formatPercent(overview.success_rate)} subtitle="acquired / (acquired + closed)" />
          <KpiCard label="Median Funding" value={formatCurrency(overview.median_funding)} />
        </div>
      </Section>

      <Section title="Companies Founded Over Time" subtitle="By founding year with status breakdown">
        <div className="rounded-xl bg-[#141414] p-8">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearData}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="year" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} interval={1} axisLine={{ stroke: CHART_COLORS.grid }} tickLine={false} />
                <YAxis tick={{ fill: CHART_COLORS.text, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(250,250,250,0.03)" }} />
                <Legend wrapperStyle={{ fontSize: 12, color: "#888", paddingTop: 16 }} />
                <Bar dataKey="operating" stackId="a" fill={STATUS_COLORS.operating} name="Operating" />
                <Bar dataKey="acquired" stackId="a" fill={STATUS_COLORS.acquired} name="Acquired" />
                <Bar dataKey="closed" stackId="a" fill={STATUS_COLORS.closed} name="Closed" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Section>

      <Section title="Top 15 Markets by Total Funding">
        <div className="rounded-xl bg-[#141414] p-8">
          <div className="h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topMarkets} layout="vertical" margin={{ left: 120 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} horizontal={false} />
                <XAxis type="number" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} tickFormatter={(v) => formatCurrency(v)} axisLine={{ stroke: CHART_COLORS.grid }} tickLine={false} />
                <YAxis type="category" dataKey="market" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} width={110} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(250,250,250,0.03)" }} />
                <Bar dataKey="total_funding" fill={CHART_COLORS.brand} name="Total Funding" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Section>

      <section className="mx-auto max-w-[1200px] px-8 py-14">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl bg-[#141414] p-8">
            <h3 className="mb-6 text-xs font-medium uppercase tracking-[0.2em] text-surface-400">Status Distribution</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="value" nameKey="name" paddingAngle={2} strokeWidth={0}>
                    {statusData.map((entry, i) => (<Cell key={i} fill={entry.color} />))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(250,250,250,0.03)" }} />
                  <Legend wrapperStyle={{ fontSize: 12, color: "#888", paddingTop: 16 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-xl bg-[#141414] p-8">
            <h3 className="mb-6 text-xs font-medium uppercase tracking-[0.2em] text-surface-400">Funding Distribution</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funding_distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
                  <XAxis dataKey="bucket" tick={{ fill: CHART_COLORS.text, fontSize: 10 }} axisLine={{ stroke: CHART_COLORS.grid }} tickLine={false} />
                  <YAxis tick={{ fill: CHART_COLORS.text, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(250,250,250,0.03)" }} />
                  <Bar dataKey="count" fill={CHART_COLORS.lightMuted} name="Companies" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      <Section title="Funding Stage Funnel" subtitle="How many companies reached each stage">
        <div className="rounded-xl bg-[#141414] p-8">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={by_stage}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="stage" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} axisLine={{ stroke: CHART_COLORS.grid }} tickLine={false} />
                <YAxis tick={{ fill: CHART_COLORS.text, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(250,250,250,0.03)" }} />
                <Bar dataKey="companies_reached" fill={CHART_COLORS.brand} name="Companies" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Section>
    </div>
  );
}
