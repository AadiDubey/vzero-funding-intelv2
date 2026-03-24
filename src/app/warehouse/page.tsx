"use client";

import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Section } from "@/components/ui/section";
import { SortableTable } from "@/components/ui/sortable-table";
import { OlapCube } from "@/components/ui/olap-cube";
import { CHART_COLORS, ChartTooltip } from "@/components/ui/chart-theme";
import { formatCurrency, formatNumber } from "@/lib/data";
import { countryName } from "@/lib/countries";
import olapData from "@/data/olap_cube.json";

type CubeView = "market_year" | "country_stage" | "market_country";

export default function WarehousePage() {
  const [view, setView] = useState<CubeView>("market_year");
  const [filterMarket, setFilterMarket] = useState("all");
  const [filterCountry, setFilterCountry] = useState("all");
  const [filterYear, setFilterYear] = useState("all");

  const data = olapData as any;
  const hasData = data.market_year?.length > 0;

  const filtered = useMemo(() => {
    let rows = data[view] || [];
    if (view === "market_year") {
      if (filterMarket !== "all") rows = rows.filter((r: any) => r.market === filterMarket);
      if (filterYear !== "all") rows = rows.filter((r: any) => String(r.founded_year) === filterYear);
    } else if (view === "country_stage") {
      if (filterCountry !== "all") rows = rows.filter((r: any) => r.country_code === filterCountry);
    } else if (view === "market_country") {
      if (filterMarket !== "all") rows = rows.filter((r: any) => r.market === filterMarket);
      if (filterCountry !== "all") rows = rows.filter((r: any) => r.country_code === filterCountry);
    }
    return rows;
  }, [data, view, filterMarket, filterCountry, filterYear]);

  // Aggregate for chart
  const chartData = useMemo(() => {
    if (view === "market_year" && filterMarket !== "all") {
      return filtered.map((r: any) => ({ name: String(r.founded_year), value: r.total_funding }));
    }
    if (view === "country_stage" && filterCountry !== "all") {
      return filtered.map((r: any) => ({ name: r.stage, value: r.total_funding }));
    }
    if (view === "market_country") {
      const agg: Record<string, number> = {};
      filtered.forEach((r: any) => { agg[r.market] = (agg[r.market] || 0) + r.total_funding; });
      return Object.entries(agg).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => ({ name: k, value: v }));
    }
    const agg: Record<string, number> = {};
    filtered.forEach((r: any) => {
      const key = view === "market_year" ? String(r.founded_year) : r.country_code;
      agg[key] = (agg[key] || 0) + r.total_funding;
    });
    return Object.entries(agg).sort((a, b) => b[1] - a[1]).slice(0, 20).map(([k, v]) => ({ name: k, value: v }));
  }, [filtered, view, filterMarket, filterCountry]);

  const selectClass = "rounded-lg bg-[#1C1B1B] px-4 py-2 text-sm text-[#FAFAFA] focus:outline-none focus:ring-1 focus:ring-[#1D9E75]/40 appearance-none";

  return (
    <div>
      <Section title="OLAP Cube Explorer" subtitle="Slice and dice the pre-aggregated data warehouse across market, country, time, and stage dimensions">
        {!hasData && (
          <div className="rounded-xl bg-[#141414] p-8 text-center mb-8">
            <p className="text-[#888]">Run the updated pipeline to populate the OLAP cube.</p>
            <p className="text-xs text-[#555] mt-2">python notebook/funding_intelligence_pipeline.py</p>
          </div>
        )}

        <p className="max-w-3xl text-sm font-light leading-relaxed text-[#888] mb-10">
          This is a pre-aggregated OLAP cube built from the star schema. Click a face of the cube to select a slice, then use filters to drill down. Each cell contains total funding, company count, and acquisition counts.
        </p>

        {/* Cube + Filters side by side */}
        <div className="grid gap-8 lg:grid-cols-[300px_1fr] mb-8">
          <div className="rounded-xl bg-[#141414] p-6 flex items-center justify-center">
            <OlapCube
              activeView={view}
              onSelectView={(v) => { setView(v); setFilterMarket("all"); setFilterCountry("all"); setFilterYear("all"); }}
            />
          </div>
          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#888] mb-4">Filters</h3>
            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-6">
          {(view === "market_year" || view === "market_country") && (
            <select value={filterMarket} onChange={(e) => setFilterMarket(e.target.value)} className={selectClass}>
              <option value="all">All Markets</option>
              {(data.available_markets || []).map((m: string) => <option key={m} value={m}>{m}</option>)}
            </select>
          )}
          {(view === "country_stage" || view === "market_country") && (
            <select value={filterCountry} onChange={(e) => setFilterCountry(e.target.value)} className={selectClass}>
              <option value="all">All Countries</option>
              {(data.available_countries || []).map((c: string) => <option key={c} value={c}>{countryName(c)}</option>)}
            </select>
          )}
          {view === "market_year" && (
            <select value={filterYear} onChange={(e) => setFilterYear(e.target.value)} className={selectClass}>
              <option value="all">All Years</option>
              {(data.available_years || []).map((y: number) => <option key={y} value={String(y)}>{y}</option>)}
            </select>
          )}
          <span className="flex items-center text-xs text-[#555]">{filtered.length} rows</span>
            </div>
          </div>
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="rounded-xl bg-[#141414] p-8 mb-8">
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: CHART_COLORS.text, fontSize: 10 }} axisLine={{ stroke: CHART_COLORS.grid }} tickLine={false} />
                  <YAxis tick={{ fill: CHART_COLORS.text, fontSize: 11 }} tickFormatter={(v) => formatCurrency(v)} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(250,250,250,0.03)" }} />
                  <Bar dataKey="value" fill={CHART_COLORS.brand} name="Total Funding" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Table */}
        {filtered.length > 0 && (
          <SortableTable
            data={filtered.slice(0, 50)}
            defaultSortKey="total_funding"
            columns={[
              ...(view.includes("market") ? [{ key: "market", label: "Market", render: (r: any) => <span className="font-medium text-surface-50">{r.market}</span>, sortValue: (r: any) => r.market }] : []),
              ...(view.includes("country") ? [{ key: "country_code", label: "Country", render: (r: any) => <span className="font-medium text-surface-50">{countryName(r.country_code)}</span>, sortValue: (r: any) => r.country_code }] : []),
              ...(view === "market_year" ? [{ key: "founded_year", label: "Year", align: "right" as const, render: (r: any) => <span className="text-surface-400">{r.founded_year}</span>, sortValue: (r: any) => r.founded_year }] : []),
              ...(view === "country_stage" ? [{ key: "stage", label: "Stage", render: (r: any) => <span className="text-surface-400">{r.stage}</span>, sortValue: (r: any) => r.stage }] : []),
              { key: "total_funding", label: "Total Funding", align: "right" as const, render: (r: any) => <span className="text-surface-300">{formatCurrency(r.total_funding)}</span>, sortValue: (r: any) => r.total_funding },
              { key: "count", label: "Companies", align: "right" as const, render: (r: any) => <span className="text-surface-400">{formatNumber(r.count)}</span>, sortValue: (r: any) => r.count },
              { key: "acquired", label: "Acquired", align: "right" as const, render: (r: any) => <span className="text-[#1D9E75]">{r.acquired || 0}</span>, sortValue: (r: any) => r.acquired || 0 },
            ]}
          />
        )}
      </Section>

      <Section title="What Is an OLAP Cube?">
        <div className="max-w-3xl space-y-4 text-sm font-light leading-relaxed text-[#888]">
          <p>OLAP (Online Analytical Processing) is a method for querying multi-dimensional data. Instead of running ad-hoc SQL queries, the data is pre-aggregated along key dimensions (market, country, time, stage) into a &quot;cube&quot; that supports instant slice-and-dice operations.</p>
          <p><strong className="font-medium text-surface-50">Slice</strong> fixes one dimension (e.g., &quot;only Software&quot;). <strong className="font-medium text-surface-50">Dice</strong> fixes multiple dimensions. <strong className="font-medium text-surface-50">Roll-up</strong> aggregates to a higher level (e.g., year → decade). <strong className="font-medium text-surface-50">Drill-down</strong> goes deeper (e.g., country → state).</p>
          <p>The cube explorer above lets you perform these operations interactively. The underlying data comes from a star schema warehouse with a central fact table surrounded by dimension tables.</p>
        </div>
      </Section>
    </div>
  );
}
