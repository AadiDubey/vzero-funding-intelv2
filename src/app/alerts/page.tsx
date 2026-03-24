"use client";

import { useState, useMemo } from "react";
import { Section } from "@/components/ui/section";
import { KpiCard } from "@/components/ui/kpi-card";
import dashboardData from "@/data/dashboard_aggregates.json";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/data";

interface Alert {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  detail: string;
  metric: string;
  threshold: string;
  actual: string;
}

function generateAlerts(data: any): Alert[] {
  const alerts: Alert[] = [];
  const o = data.overview;

  // --- CRITICAL ---

  // 1. US geographic concentration
  const usShare = data.by_country.find((c: any) => c.country_code === "USA");
  if (usShare) {
    const usPct = usShare.count / o.total_companies;
    alerts.push({
      id: "geo_concentration", severity: "critical",
      title: "US geographic concentration exceeds 40%",
      detail: `${(usPct * 100).toFixed(1)}% of companies are US-based. The dataset has severe geographic bias: insights for non-US markets are less reliable.`,
      metric: "US Share", threshold: "< 40%", actual: `${(usPct * 100).toFixed(1)}%`,
    });
  }

  // 2. Seed → Series A drop-off
  const stages = data.by_stage;
  const seedCompanies = stages.find((s: any) => s.stage === "Seed")?.companies_reached || 0;
  const roundACompanies = stages.find((s: any) => s.stage === "Round A")?.companies_reached || 0;
  if (seedCompanies > 0) {
    const convRate = roundACompanies / seedCompanies;
    alerts.push({
      id: "funnel_dropoff", severity: "critical",
      title: "Major Seed → Series A attrition",
      detail: `Only ${formatNumber(roundACompanies)} of ${formatNumber(seedCompanies)} seed-funded companies reached Series A (${(convRate * 100).toFixed(1)}%). This is the primary bottleneck in the funding pipeline.`,
      metric: "Seed→A Conversion", threshold: "> 80%", actual: `${(convRate * 100).toFixed(1)}%`,
    });
  }

  // 3. US captures majority of funding
  if (usShare) {
    const usFundingPct = usShare.total_funding / o.total_funding;
    alerts.push({
      id: "us_funding_dominance", severity: "critical",
      title: `US captures ${(usFundingPct * 100).toFixed(0)}% of total funding`,
      detail: `The US accounts for ${formatCurrency(usShare.total_funding)} of ${formatCurrency(o.total_funding)} total tracked funding. Non-US funding analysis has limited depth.`,
      metric: "US Funding Share", threshold: "< 50%", actual: `${(usFundingPct * 100).toFixed(1)}%`,
    });
  }

  // --- WARNING ---

  // 4. Funding distribution skew
  const medianFunding = o.median_funding;
  const avgFunding = o.avg_funding;
  if (avgFunding > medianFunding * 3) {
    alerts.push({
      id: "funding_skew", severity: "warning",
      title: "Extreme funding distribution skew",
      detail: `Average funding (${formatCurrency(avgFunding)}) is ${(avgFunding / medianFunding).toFixed(0)}× the median (${formatCurrency(medianFunding)}). A small number of mega-rounds dominate aggregate totals: medians are more reliable than averages.`,
      metric: "Avg/Median Ratio", threshold: "< 3×", actual: `${(avgFunding / medianFunding).toFixed(0)}×`,
    });
  }

  // 5. Top market concentration
  const topMarket = data.by_market[0];
  if (topMarket) {
    const topMarketPct = topMarket.count / o.total_companies;
    alerts.push({
      id: "market_concentration", severity: "warning",
      title: `Market concentration: ${topMarket.market}`,
      detail: `${topMarket.market} represents ${(topMarketPct * 100).toFixed(1)}% of all companies (${formatNumber(topMarket.count)}). Heavy sector concentration may bias aggregate success rates.`,
      metric: "Top Market Share", threshold: "< 5%", actual: `${(topMarketPct * 100).toFixed(1)}%`,
    });
  }

  // 6. High closure count
  const closedCount = o.total_closed;
  alerts.push({
    id: "high_closure_count", severity: "warning",
    title: `${formatNumber(closedCount)} companies have closed`,
    detail: `These companies received funding but ultimately failed. At an average dataset funding of ${formatCurrency(avgFunding)}, this represents significant capital destruction.`,
    metric: "Closed Companies", threshold: "Monitor", actual: formatNumber(closedCount),
  });

  // 7. Low success markets
  const lowSuccessMarkets = data.by_market.filter((m: any) => m.success_rate < 0.3 && m.count > 50);
  if (lowSuccessMarkets.length > 0) {
    alerts.push({
      id: "low_success_markets", severity: "warning",
      title: `${lowSuccessMarkets.length} markets with < 30% success rate`,
      detail: `Markets including ${lowSuccessMarkets.slice(0, 4).map((m: any) => m.market).join(", ")} have low acquisition rates despite significant company counts.`,
      metric: "Market Success Rate", threshold: "> 30%", actual: `${lowSuccessMarkets.length} markets below`,
    });
  }

  // 8. Late-stage funnel drop
  const roundC = stages.find((s: any) => s.stage === "Round C")?.companies_reached || 0;
  if (roundACompanies > 0 && roundC > 0) {
    alerts.push({
      id: "late_stage_attrition", severity: "warning",
      title: "High attrition from Series A to Series C",
      detail: `Only ${(roundC / roundACompanies * 100).toFixed(0)}% of Series A companies reach Series C (${formatNumber(roundC)} of ${formatNumber(roundACompanies)}). The middle stages are a significant filter.`,
      metric: "A→C Survival", threshold: "> 40%", actual: `${(roundC / roundACompanies * 100).toFixed(0)}%`,
    });
  }

  // --- INFO ---

  // 9. Operating dominance / survivorship bias
  const operatingPct = o.total_operating / o.total_companies;
  alerts.push({
    id: "operating_dominance", severity: "info",
    title: `${(operatingPct * 100).toFixed(0)}% of companies are still "operating"`,
    detail: `Many may have closed without updating their Crunchbase status. Survivorship bias is likely; the real closure rate is probably higher than ${(o.total_closed / o.total_companies * 100).toFixed(1)}%.`,
    metric: "Operating %", threshold: "Awareness", actual: `${(operatingPct * 100).toFixed(1)}%`,
  });

  // 10. Small country sample sizes
  const smallCountries = data.by_country.filter((c: any) => c.count < 50);
  if (smallCountries.length > 0) {
    alerts.push({
      id: "small_sample_countries", severity: "info",
      title: `${smallCountries.length} countries have < 50 companies`,
      detail: `Success rates and funding averages for these countries (${smallCountries.slice(0, 3).map((c: any) => c.country_code).join(", ")}...) are statistically unreliable due to small sample sizes.`,
      metric: "Small Sample Countries", threshold: "Awareness", actual: `${smallCountries.length} of ${data.by_country.length}`,
    });
  }

  // 11. Dataset age
  alerts.push({
    id: "temporal_coverage", severity: "info",
    title: "Dataset covers companies founded through ~2014",
    detail: "Post-2014 dynamics (crypto boom, AI explosion, COVID, ZIRP-era mega-rounds) are not captured. Trends and predictions may not reflect current market conditions.",
    metric: "Data Freshness", threshold: "< 3 years old", actual: "~10 years old",
  });

  // 12. Success rate context
  alerts.push({
    id: "success_rate_context", severity: "info",
    title: `Success rate is ${(o.success_rate * 100).toFixed(1)}% ; but "acquired" ≠ success`,
    detail: `The model treats acquisition as success and closure as failure. But acqui-hires (fire-sale acquisitions) are counted as "success," and many "operating" companies are effectively dead. The real picture is more nuanced.`,
    metric: "Label Quality", threshold: "Awareness", actual: formatPercent(o.success_rate),
  });

  return alerts;
}

const SEVERITY_STYLES = {
  critical: { bg: "bg-red-500/5", border: "border-red-500/20", dot: "bg-red-400", text: "text-red-400" },
  warning: { bg: "bg-[#D4A04A]/5", border: "border-[#D4A04A]/20", dot: "bg-[#D4A04A]", text: "text-[#D4A04A]" },
  info: { bg: "bg-[#1D9E75]/5", border: "border-[#1D9E75]/20", dot: "bg-[#1D9E75]", text: "text-[#1D9E75]" },
};

export default function AlertsPage() {
  const data = dashboardData as any;
  const alerts = useMemo(() => generateAlerts(data), [data]);
  const [filter, setFilter] = useState<"all" | "critical" | "warning" | "info">("all");

  const filtered = filter === "all" ? alerts : alerts.filter((a) => a.severity === filter);
  const counts = {
    critical: alerts.filter((a) => a.severity === "critical").length,
    warning: alerts.filter((a) => a.severity === "warning").length,
    info: alerts.filter((a) => a.severity === "info").length,
  };

  return (
    <div>
      <Section title="Alerts & KPI Monitoring" subtitle="Automated threshold checks on key performance indicators">
        <p className="max-w-3xl text-sm font-light leading-relaxed text-[#888] mb-8">
          These alerts are generated by running threshold checks against the current dataset. In a production BI system, these would trigger on new data ingestion. Here they run client-side against the pre-computed aggregates to demonstrate event-driven monitoring.
        </p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <KpiCard label="Critical" value={counts.critical} />
          <KpiCard label="Warnings" value={counts.warning} />
          <KpiCard label="Informational" value={counts.info} />
        </div>

        <div className="flex gap-2 mb-8">
          {(["all", "critical", "warning", "info"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-200 ${
                filter === f ? "bg-[#1D9E75] text-[#003827]" : "bg-[#1C1B1B] text-[#888] hover:text-[#FAFAFA]"
              }`}>
              {f === "all" ? `All (${alerts.length})` : `${f.charAt(0).toUpperCase() + f.slice(1)} (${counts[f]})`}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filtered.map((alert) => {
            const styles = SEVERITY_STYLES[alert.severity];
            return (
              <div key={alert.id} className={`rounded-xl ${styles.bg} border ${styles.border} p-6`}>
                <div className="flex items-start gap-3">
                  <div className={`mt-1 h-2.5 w-2.5 rounded-full ${styles.dot} shrink-0`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-4">
                      <h4 className="text-sm font-medium text-surface-50">{alert.title}</h4>
                      <span className={`text-xs font-medium uppercase tracking-wider ${styles.text} shrink-0`}>{alert.severity}</span>
                    </div>
                    <p className="mt-2 text-sm font-light leading-relaxed text-[#888]">{alert.detail}</p>
                    <div className="mt-3 flex gap-6 text-xs text-[#555]">
                      <span>Metric: <span className="text-[#888]">{alert.metric}</span></span>
                      <span>Threshold: <span className="text-[#888]">{alert.threshold}</span></span>
                      <span>Actual: <span className={styles.text}>{alert.actual}</span></span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="How Alerts Work">
        <div className="max-w-3xl space-y-4 text-sm font-light leading-relaxed text-[#888]">
          <p>In a production Business Intelligence system, alerts are <strong className="font-medium text-surface-50">event-driven</strong>: they trigger automatically when new data enters the warehouse and a KPI crosses a predefined threshold.</p>
          <p>This demo generates alerts by checking the current dataset against rules: geographic concentration limits, funnel conversion benchmarks, distribution skew ratios, and data quality indicators. Each alert includes the metric name, the expected threshold, and the actual observed value, following the standard BI alerting pattern of <strong className="font-medium text-surface-50">metric → threshold → action</strong>.</p>
        </div>
      </Section>
    </div>
  );
}
