"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Section } from "@/components/ui/section";
import { SortableTable } from "@/components/ui/sortable-table";
import { CHART_COLORS, ChartTooltip } from "@/components/ui/chart-theme";
import dashboardData from "@/data/dashboard_aggregates.json";
import { formatCurrency, formatNumber } from "@/lib/data";

const STAGE_DESCRIPTIONS: Record<string, string> = {
  "Seed": "The earliest institutional funding. Typically $100K–$2M to validate an idea, build an MVP, and find initial product-market fit.",
  "Angel": "Pre-institutional capital from individual investors. Usually smaller checks ($25K–$500K) in exchange for equity at the earliest stage.",
  "Round A": "Series A: the first major venture round. Typically $2M–$15M to scale a product that has early traction and a clear market.",
  "Round B": "Series B: growth capital. Typically $10M–$50M to scale operations, expand the team, and accelerate customer acquisition.",
  "Round C": "Series C: expansion capital. $30M–$100M+ to enter new markets, make acquisitions, or prepare for an eventual IPO.",
  "Round D": "Series D: late-stage funding. Usually $50M–$200M+ for companies approaching profitability or preparing for public listing.",
  "Round E": "Series E and beyond: rare, large rounds for companies that have delayed IPO or need significant capital for global expansion.",
  "Round F": "Series F: very late-stage. Typically indicates a company that has raised many rounds before a liquidity event.",
  "Round G": "Series G: exceptionally late-stage funding, seen in companies that have grown to massive scale before going public.",
  "Round H": "Series H: the furthest venture rounds. Extremely rare, reserved for the largest private companies.",
  "Venture": "General venture funding: rounds not categorized into a specific series (Seed through H).",
  "Equity Crowdfunding": "Capital raised from a large number of small investors, typically through online platforms. Amounts vary widely.",
  "Undisclosed": "Funding rounds where the amount or stage was not publicly reported.",
  "Convertible Note": "A short-term debt instrument that converts into equity at a later round, often used between seed and Series A.",
  "Debt Financing": "Non-dilutive capital: loans that must be repaid. Companies use this to avoid giving up equity.",
  "Private Equity": "Large investments in mature private companies, often involving majority stakes and operational restructuring.",
  "Post-IPO": "Capital raised after a company has already gone public, through secondary offerings or follow-on equity.",
  "Grant": "Non-dilutive funding from governments, foundations, or competitions. No equity given up.",
};

export default function StagesPage() {
  const stages = dashboardData.by_stage.map((s: any, i: number) => {
    const prev = i > 0 ? dashboardData.by_stage[i - 1].companies_reached : s.companies_reached;
    const change = i > 0 ? ((s.companies_reached - prev) / prev * 100) : 0;
    let changeLabel = "—";
    if (i > 0) {
      changeLabel = change >= 0 ? `+${change.toFixed(0)}%` : `${change.toFixed(0)}%`;
    }
    return { ...s, avg_amount: Number(s.avg_amount), total_amount: Number(s.total_amount), change, changeLabel };
  });

  const tableColumns = [
    { key: "stage", label: "Stage", render: (r: any) => <span className="font-medium text-surface-50">{r.stage}</span>, sortValue: (r: any) => r.stage },
    { key: "companies_reached", label: "Companies", align: "right" as const, render: (r: any) => <span className="text-surface-400">{formatNumber(r.companies_reached)}</span>, sortValue: (r: any) => r.companies_reached },
    { key: "avg_amount", label: "Avg Amount", align: "right" as const, render: (r: any) => <span className="text-surface-300">{formatCurrency(r.avg_amount)}</span>, sortValue: (r: any) => r.avg_amount },
    { key: "total_amount", label: "Total Amount", align: "right" as const, render: (r: any) => <span className="text-surface-300">{formatCurrency(r.total_amount)}</span>, sortValue: (r: any) => r.total_amount },
    { key: "change", label: "vs. Prior", align: "right" as const, render: (r: any) => (
      <span className={r.change > 0 ? "text-[#1D9E75]" : r.change < 0 ? "text-surface-400" : ""}>{r.changeLabel}</span>
    ), sortValue: (r: any) => r.change },
  ];

  return (
    <div>
      <Section title="Funding Stage Funnel" subtitle="How many companies reached each funding stage">
        <div className="rounded-xl bg-[#141414] p-8">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stages}>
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

      <Section title="Average Deal Size by Stage" subtitle="How much capital is raised at each round">
        <div className="rounded-xl bg-[#141414] p-8">
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stages}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="stage" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} axisLine={{ stroke: CHART_COLORS.grid }} tickLine={false} />
                <YAxis tick={{ fill: CHART_COLORS.text, fontSize: 11 }} tickFormatter={(v) => formatCurrency(v)} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(250,250,250,0.03)" }} />
                <Bar dataKey="avg_amount" fill={CHART_COLORS.warning} name="Avg Amount" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Section>

      <Section title="Stage Breakdown">
        <SortableTable data={stages} columns={tableColumns} defaultSortKey="companies_reached" />
      </Section>

      <Section title="What Each Stage Means" subtitle="A guide to how startup funding rounds work">
        <div className="grid gap-4 md:grid-cols-2">
          {stages.map((s: any) => {
            const desc = STAGE_DESCRIPTIONS[s.stage];
            if (!desc) return null;
            return (
              <div key={s.stage} className="rounded-xl bg-[#141414] p-6">
                <h4 className="text-sm font-medium text-surface-50">{s.stage}</h4>
                <p className="mt-2 text-sm font-light leading-relaxed text-[#888]">{desc}</p>
              </div>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
