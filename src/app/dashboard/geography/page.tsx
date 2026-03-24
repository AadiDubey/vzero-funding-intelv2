"use client";

import { useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Section } from "@/components/ui/section";
import { KpiCard } from "@/components/ui/kpi-card";
import { SortableTable } from "@/components/ui/sortable-table";
import { CHART_COLORS, ChartTooltip } from "@/components/ui/chart-theme";
import dashboardData from "@/data/dashboard_aggregates.json";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/data";
import { countryName } from "@/lib/countries";
import { NUMERIC_TO_ISO3 } from "@/lib/country-ids";

const ComposableMap = dynamic(() => import("react-simple-maps").then((m) => m.ComposableMap), { ssr: false });
const Geographies = dynamic(() => import("react-simple-maps").then((m) => m.Geographies), { ssr: false });
const Geography = dynamic(() => import("react-simple-maps").then((m) => m.Geography), { ssr: false });
const ZoomableGroup = dynamic(() => import("react-simple-maps").then((m) => m.ZoomableGroup), { ssr: false });

const GEO_URL = "/countries-110m.json";
const GEO_URL_CDN = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

function FundingMap({ countries }: { countries: any[] }) {
  const [hovered, setHovered] = useState<any>(null);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState<[number, number]>([10, 20]);

  const countryMap = useMemo(() => {
    const map: Record<string, any> = {};
    countries.forEach((c) => { map[c.country_code] = c; });
    return map;
  }, [countries]);

  // Quantile breaks: hard visual tiers instead of smooth curve
  const colorScale = useMemo(() => {
    const sorted = [...countries].sort((a, b) => a.total_funding - b.total_funding);
    const n = sorted.length;
    const tiers: Record<string, number> = {};
    sorted.forEach((c, i) => {
      const pct = i / (n - 1);
      // 5 tiers: bottom 50%, 50-75%, 75-90%, 90-97%, top 3%
      if (pct < 0.5) tiers[c.country_code] = 0.12;
      else if (pct < 0.75) tiers[c.country_code] = 0.25;
      else if (pct < 0.9) tiers[c.country_code] = 0.45;
      else if (pct < 0.97) tiers[c.country_code] = 0.7;
      else tiers[c.country_code] = 1.0;
    });
    return tiers;
  }, [countries]);

  const maxFunding = useMemo(() => Math.max(...countries.map((c) => c.total_funding)), [countries]);

  const getColor = (iso3: string) => {
    if (!colorScale[iso3]) return "#0C0C0C";
    return `rgba(29, 158, 117, ${colorScale[iso3]})`;
  };

  const handleZoomIn = useCallback(() => setZoom((z) => Math.min(z * 1.5, 8)), []);
  const handleZoomOut = useCallback(() => setZoom((z) => Math.max(z / 1.5, 1)), []);
  const handleReset = useCallback(() => { setZoom(1); setCenter([10, 20]); }, []);

  return (
    <div className="relative">
      <div className="rounded-xl bg-[#0D0D0D] p-4 md:p-8">
        <div className="absolute top-6 right-6 z-10 flex flex-col gap-1 md:top-10 md:right-10">
          <button onClick={handleZoomIn} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1C1B1B] text-sm text-[#888] transition-colors hover:text-[#FAFAFA]">+</button>
          <button onClick={handleZoomOut} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1C1B1B] text-sm text-[#888] transition-colors hover:text-[#FAFAFA]">−</button>
          <button onClick={handleReset} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1C1B1B] text-[10px] text-[#888] transition-colors hover:text-[#FAFAFA]">↺</button>
        </div>

        <div className="h-[460px] w-full">
          <ComposableMap
            projection="geoMercator"
            projectionConfig={{ scale: 140, center: [10, 20] }}
            style={{ width: "100%", height: "100%" }}
          >
            <ZoomableGroup
              zoom={zoom}
              center={center}
              onMoveEnd={({ coordinates, zoom: z }: any) => { setCenter(coordinates as [number, number]); setZoom(z); }}
            >
              <Geographies geography={GEO_URL_CDN}>
                {({ geographies }: any) =>
                  geographies.map((geo: any) => {
                    const numericId = geo.id || "";
                    const iso3 = NUMERIC_TO_ISO3[numericId] || "";
                    const data = countryMap[iso3];
                    return (
                      <Geography
                        key={geo.rpiKey || geo.id}
                        geography={geo}
                        fill={getColor(iso3)}
                        stroke="#0A0A0A"
                        strokeWidth={0.5}
                        onMouseEnter={() => data && setHovered(data)}
                        onMouseLeave={() => setHovered(null)}
                        style={{
                          default: { outline: "none" },
                          hover: { outline: "none", fill: data ? "#1D9E75" : "#1C1B1B" },
                          pressed: { outline: "none" },
                        }}
                      />
                    );
                  })
                }
              </Geographies>
            </ZoomableGroup>
          </ComposableMap>
        </div>

        <div className="mt-6 flex items-center gap-2 text-xs text-[#888]">
          <span>Low</span>
          {[0.12, 0.25, 0.45, 0.7, 1.0].map((alpha, i) => (
            <div key={i} className="h-3 flex-1 first:rounded-l-full last:rounded-r-full"
              style={{ backgroundColor: `rgba(29, 158, 117, ${alpha})` }} />
          ))}
          <span>High</span>
        </div>
      </div>

      {hovered && (
        <div className="pointer-events-none absolute left-8 top-8 rounded-lg bg-[#1C1B1B] px-4 py-3 text-xs shadow-xl md:left-10 md:top-10" style={{ border: "1px solid rgba(61, 73, 67, 0.15)" }}>
          <p className="font-medium text-surface-50">{countryName(hovered.country_code)}</p>
          <p className="mt-1 text-[#888]">{formatNumber(hovered.count)} companies</p>
          <p className="text-[#888]">{formatCurrency(hovered.total_funding)} total funding</p>
          <p className="text-[#888]">{formatPercent(hovered.success_rate)} success rate</p>
        </div>
      )}
    </div>
  );
}

export default function GeographyPage() {
  const countries = dashboardData.by_country.map((c: any) => ({
    ...c, total_funding: Number(c.total_funding), avg_funding: Number(c.avg_funding), name: countryName(c.country_code),
  }));

  const usShare = countries.find((c: any) => c.country_code === "USA");
  const usPercent = usShare ? (usShare.count / dashboardData.overview.total_companies * 100).toFixed(1) : "0";

  const countriesNamed = countries.map((c: any) => ({ ...c, name: countryName(c.country_code) }));

  const tableColumns = [
    { key: "name", label: "Country", render: (r: any) => <span className="font-medium text-surface-50">{r.name}</span>, sortValue: (r: any) => r.name },
    { key: "count", label: "Companies", align: "right" as const, render: (r: any) => <span className="text-surface-400">{formatNumber(r.count)}</span>, sortValue: (r: any) => r.count },
    { key: "total_funding", label: "Total Funding", align: "right" as const, render: (r: any) => <span className="text-surface-300">{formatCurrency(r.total_funding)}</span>, sortValue: (r: any) => r.total_funding },
    { key: "avg_funding", label: "Avg Funding", align: "right" as const, render: (r: any) => <span className="text-surface-400">{formatCurrency(r.avg_funding)}</span>, sortValue: (r: any) => r.avg_funding },
    { key: "success_rate", label: "Success Rate", align: "right" as const, render: (r: any) => (
      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${r.success_rate > 0.6 ? "bg-[#1D9E75]/10 text-[#1D9E75]" : r.success_rate > 0.4 ? "bg-[#D4A04A]/10 text-[#D4A04A]" : "bg-surface-400/10 text-surface-400"}`}>{formatPercent(r.success_rate)}</span>
    ), sortValue: (r: any) => r.success_rate },
  ];

  return (
    <div>
      <Section title="Geographic Distribution" subtitle={`Where startups are founded and funded across ${(dashboardData as any).overview.countries} countries`}>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard label="Countries" value={formatNumber(dashboardData.overview.countries)} />
          <KpiCard label="US Share" value={`${usPercent}%`} subtitle="of all companies" />
          <KpiCard label="Top Country" value="United States" subtitle={usShare ? formatCurrency(usShare.total_funding) : ""} />
          <KpiCard label="Avg Funding (Global)" value={formatCurrency(dashboardData.overview.avg_funding)} />
        </div>
      </Section>

      <Section title="Global Funding Map" subtitle="Funding concentration by country: scroll to zoom, drag to pan">
        <FundingMap countries={countries} />
      </Section>

      <Section title="Top Countries by Total Funding">
        <div className="rounded-xl bg-[#141414] p-8">
          <div className="h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countriesNamed.slice(0, 20)} layout="vertical" margin={{ left: 100 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} horizontal={false} />
                <XAxis type="number" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} tickFormatter={(v) => formatCurrency(v)} axisLine={{ stroke: CHART_COLORS.grid }} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} width={90} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(250,250,250,0.03)" }} />
                <Bar dataKey="total_funding" fill={CHART_COLORS.brand} name="Total Funding" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Section>

      <Section title="Country Scorecard">
        <SortableTable data={countriesNamed.slice(0, 20)} columns={tableColumns} defaultSortKey="total_funding" />
      </Section>
    </div>
  );
}
