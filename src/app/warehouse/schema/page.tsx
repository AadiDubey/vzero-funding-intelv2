"use client";

import { Section } from "@/components/ui/section";
import { SortableTable } from "@/components/ui/sortable-table";
import schemaData from "@/data/star_schema.json";
import etlData from "@/data/etl_log.json";

export default function SchemaPage() {
  const schema = schemaData as any;
  const etl = etlData as any;

  return (
    <div>
      <Section title="Star Schema Design" subtitle="How the flat Crunchbase CSV decomposes into a dimensional warehouse">
        <p className="max-w-3xl text-sm font-light leading-relaxed text-[#888] mb-10">
          A star schema organizes data into a central <strong className="font-medium text-surface-50">fact table</strong> (one row per startup, containing all numeric measures) surrounded by <strong className="font-medium text-surface-50">dimension tables</strong> that describe the &quot;who, what, when, where&quot; context. This design enables fast aggregation across any combination of dimensions.
        </p>

        {/* Schema diagram using pure CSS/HTML */}
        <div className="rounded-xl bg-[#141414] p-8 mb-8">
          <div className="flex flex-col items-center gap-8">
            {/* Dimension tables row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-4xl">
              {[
                { name: "dim_market", fields: ["market_id (PK)", "market_name"], rows: schema.dimensions?.dim_market?.length || "—" },
                { name: "dim_country", fields: ["country_id (PK)", "country_code"], rows: schema.dimensions?.dim_country?.length || "—" },
                { name: "dim_time", fields: ["time_id (PK)", "year", "decade", "era"], rows: schema.dimensions?.dim_time?.length || "—" },
                { name: "dim_stage", fields: ["stage_id (PK)", "stage_name", "stage_order"], rows: schema.dimensions?.dim_stage?.length || "—" },
              ].map((dim) => (
                <div key={dim.name} className="rounded-lg bg-[#1C1B1B] p-4">
                  <h4 className="text-xs font-medium text-[#1D9E75] uppercase tracking-wider">{dim.name}</h4>
                  <p className="text-xs text-[#555] mt-1">{dim.rows} rows</p>
                  <div className="mt-3 space-y-1">
                    {dim.fields.map((f) => (
                      <p key={f} className={`text-xs ${f.includes("PK") ? "text-[#FAFAFA] font-medium" : "text-[#888]"}`}>{f}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Connector: dims → fact */}
            <div className="flex flex-col items-center gap-0">
              <div className="w-px h-6 bg-[#1D9E75]/20" />
              <div className="text-[#1D9E75]/40 text-xs">▼</div>
            </div>

            {/* Fact table */}
            <div className="rounded-lg bg-[#1C1B1B] p-6 w-full max-w-2xl">
              <h4 className="text-sm font-medium text-[#FAFAFA]">fact_startup</h4>
              <p className="text-xs text-[#555] mt-1">{schema.fact_table?.rows || "—"} rows</p>
              <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-1">
                <p className="text-xs text-[#888]">market_id (FK)</p>
                <p className="text-xs text-[#888]">funding_total_usd</p>
                <p className="text-xs text-[#888]">country_id (FK)</p>
                <p className="text-xs text-[#888]">funding_rounds</p>
                <p className="text-xs text-[#888]">time_id (FK)</p>
                <p className="text-xs text-[#888]">seed, venture, angel</p>
                <p className="text-xs text-[#888]">status_encoded</p>
                <p className="text-xs text-[#888]">round_A through round_H</p>
              </div>
            </div>

            {/* Connector: fact → aggregates */}
            <div className="flex flex-col items-center gap-0">
              <div className="w-px h-6 bg-[#D4A04A]/20" />
              <div className="text-[#D4A04A]/40 text-xs">▼</div>
            </div>

            {/* Aggregate tables */}
            <div className="grid grid-cols-3 gap-4 w-full max-w-3xl">
              {[
                { name: "agg_market_year", dims: "Market × Year" },
                { name: "agg_country_stage", dims: "Country × Stage" },
                { name: "agg_market_country", dims: "Market × Country" },
              ].map((agg) => (
                <div key={agg.name} className="rounded-lg bg-[#1C1B1B] p-4 text-center">
                  <h4 className="text-xs font-medium text-[#D4A04A] uppercase tracking-wider">{agg.name}</h4>
                  <p className="text-xs text-[#888] mt-1">{agg.dims}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ETL Pipeline */}
      <Section title="ETL Pipeline" subtitle="Extract, Transform, Load; data quality at each step">
        {etl.steps?.length > 0 ? (
          <div className="space-y-3">
            {etl.steps.map((step: any, i: number) => (
              <div key={i} className="flex items-center gap-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1D9E75]/10 text-xs font-medium text-[#1D9E75]">{i + 1}</div>
                <div className="flex-1 rounded-xl bg-[#141414] p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-surface-50">{step.step}</h4>
                    <span className="text-xs text-[#888]">{step.rows_in.toLocaleString()} → {step.rows_out.toLocaleString()}</span>
                  </div>
                  {step.notes && <p className="text-xs text-[#555] mt-1">{step.notes}</p>}
                  {step.rows_dropped > 0 && <p className="text-xs text-[#D4A04A] mt-1">{step.rows_dropped.toLocaleString()} rows dropped ({step.drop_pct}%)</p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-[#141414] p-8 text-center">
            <p className="text-[#888]">Run the updated pipeline to see ETL metrics.</p>
          </div>
        )}

        {etl.data_quality?.null_rates && (
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
            {Object.entries(etl.data_quality.null_rates).map(([col, rate]: [string, any]) => (
              <div key={col} className="rounded-xl bg-[#141414] p-4 text-center">
                <p className="text-xs text-[#555]">{col}</p>
                <p className={`mt-1 text-lg font-medium ${rate > 10 ? "text-[#D4A04A]" : "text-[#1D9E75]"}`}>{rate}%</p>
                <p className="text-xs text-[#555]">null rate</p>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}
