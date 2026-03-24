"use client";

import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Section } from "@/components/ui/section";
import { SortableTable } from "@/components/ui/sortable-table";
import { CHART_COLORS, ChartTooltip } from "@/components/ui/chart-theme";
import predictionData from "@/data/prediction_lookup.json";
import classificationData from "@/data/classification_metrics.json";
import { countryName } from "@/lib/countries";
import { featureName } from "@/lib/features";

export default function PredictPage() {
  const { markets, countries, funding_buckets, round_options, lookup } = predictionData;
  const [market, setMarket] = useState(markets[0] || "Software");
  const [country, setCountry] = useState(countries[0] || "USA");
  const [funding, setFunding] = useState(funding_buckets[1] || "1M-10M");
  const [rounds, setRounds] = useState(round_options[1] || 2);
  
  const key = `${market}|${country}|${funding}|${rounds}`;
  const result = (lookup as Record<string, any>)[key];

  const models = (classificationData as any).models || [];
  const featureImps = ((classificationData as any).feature_importances || [])
    .slice(0, 12)
    .map((f: any) => ({ ...f, label: featureName(f.feature) }));

  const selectClass = "w-full rounded-lg bg-[#1C1B1B] px-4 py-2.5 text-sm text-surface-50 focus:outline-none focus:ring-1 focus:ring-[#1D9E75]/40 appearance-none";

  return (
    <div>
      <Section title="Startup Success Prediction" subtitle="Will your startup get acquired or close? Seven classification models trained on 5,500 startup outcomes.">
        <p className="max-w-3xl text-sm font-light leading-relaxed text-surface-400 mb-10">
          Select a market, country, funding range, and number of rounds below. The model returns the predicted probability of acquisition based on historical patterns from the Crunchbase dataset. This is not financial advice: it&apos;s a statistical lookup based on what happened to similar companies.
        </p>
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Form */}
          <div className="space-y-5 rounded-xl bg-[#141414] p-8">
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-surface-400">Your Startup Profile</h3>
            <div>
              <label className="mb-2 block text-xs text-surface-400">Market</label>
              <select value={market} onChange={(e) => setMarket(e.target.value)} className={selectClass}>
                {markets.map((m: string) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-xs text-surface-400">Country</label>
              <select value={country} onChange={(e) => setCountry(e.target.value)} className={selectClass}>
                {countries.map((c: string) => <option key={c} value={c}>{countryName(c)}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-xs text-surface-400">Total Funding</label>
              <select value={funding} onChange={(e) => setFunding(e.target.value)} className={selectClass}>
                {funding_buckets.map((b: string) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-xs text-surface-400">Funding Rounds</label>
              <select value={rounds} onChange={(e) => setRounds(Number(e.target.value))} className={selectClass}>
                {round_options.map((r: number) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>

          {/* Result */}
          <div className="flex flex-col items-center justify-center rounded-xl bg-[#141414] p-8">
            {result ? (
              <>
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-surface-400">Probability of Acquisition</p>
                <p className={`mt-4 text-6xl font-light tracking-tight ${result.probability_acquired > 0.5 ? "text-[#1D9E75]" : "text-surface-400"}`}>
                  {(result.probability_acquired * 100).toFixed(1)}%
                </p>
                <div className="mt-6 h-2 w-full max-w-xs overflow-hidden rounded-full bg-[#1C1B1B]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${result.probability_acquired * 100}%`,
                      backgroundColor: result.probability_acquired > 0.5 ? "#1D9E75" : "#525252",
                    }}
                  />
                </div>
                <div className="mt-4 flex gap-8 text-xs">
                  <span className="text-[#1D9E75]">Acquired: {(result.probability_acquired * 100).toFixed(1)}%</span>
                  <span className="text-surface-400">Closed: {(result.probability_closed * 100).toFixed(1)}%</span>
                </div>
                <p className="mt-6 text-xs text-surface-400">Based on {market} startups in {countryName(country)} with {funding} funding across {rounds} round(s)</p>
              </>
            ) : (
              <p className="text-sm font-light text-surface-400">No prediction available for this combination. Try a different set of inputs.</p>
            )}
          </div>
        </div>
      </Section>

      <Section title="Model Performance Comparison" subtitle="5-fold cross-validated metrics: seven models from linear to ensemble to instance-based">
        <SortableTable
          data={models}
          defaultSortKey="f1"
          columns={[
            { key: "model_name", label: "Model", render: (m: any) => (
              <span className="font-medium text-surface-50">
                {m.model_name}
                {m.model_name === (classificationData as any).best_model && (
                  <span className="ml-2 rounded-full bg-[#1D9E75]/10 px-2 py-0.5 text-xs text-[#1D9E75]">Best</span>
                )}
              </span>
            ), sortValue: (m: any) => m.model_name },
            { key: "accuracy", label: "Accuracy", align: "right", render: (m: any) => <span className="text-surface-300">{(m.accuracy * 100).toFixed(1)}%</span>, sortValue: (m: any) => m.accuracy },
            { key: "precision", label: "Precision", align: "right", render: (m: any) => <span className="text-surface-300">{(m.precision * 100).toFixed(1)}%</span>, sortValue: (m: any) => m.precision },
            { key: "recall", label: "Recall", align: "right", render: (m: any) => <span className="text-surface-300">{(m.recall * 100).toFixed(1)}%</span>, sortValue: (m: any) => m.recall },
            { key: "f1", label: "F1", align: "right", render: (m: any) => <span className="text-surface-300">{(m.f1 * 100).toFixed(1)}%</span>, sortValue: (m: any) => m.f1 },
            { key: "roc_auc", label: "ROC-AUC", align: "right", render: (m: any) => <span className="text-surface-300">{(m.roc_auc * 100).toFixed(1)}%</span>, sortValue: (m: any) => m.roc_auc },
          ]}
        />
      </Section>

      <Section title="Feature Importances" subtitle="What matters most in predicting startup success">
        <div className="rounded-xl bg-[#141414] p-8">
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={featureImps} layout="vertical" margin={{ left: 170 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} horizontal={false} />
                <XAxis type="number" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} axisLine={{ stroke: CHART_COLORS.grid }} tickLine={false} />
                <YAxis type="category" dataKey="label" tick={{ fill: CHART_COLORS.text, fontSize: 11 }} width={160} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(250,250,250,0.03)" }} />
                <Bar dataKey="importance" fill={CHART_COLORS.brand} name="Importance" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Section>

      <Section title="How This Works">
        <div className="max-w-3xl space-y-4 text-sm font-light leading-relaxed text-[#888]">
          <p>The prediction is a pre-computed lookup. We trained seven classifiers on ~5,500 startups that had a definitive outcome (acquired or closed), then selected the best performer by F1 score to generate predictions for every valid combination of market, country, funding bucket, and round count.</p>
          <p><strong className="font-medium text-surface-50">Why these seven models?</strong> They cover every major paradigm in machine learning. <strong className="font-medium text-surface-50">Logistic Regression</strong> is the linear baseline: interpretable coefficients, calibrated probabilities. <strong className="font-medium text-surface-50">Decision Tree</strong> is a single tree: pure interpretability, shows what splits matter. <strong className="font-medium text-surface-50">Random Forest</strong> averages many trees to reduce variance. <strong className="font-medium text-surface-50">XGBoost</strong> builds trees sequentially, correcting errors (current SOTA for tabular data). <strong className="font-medium text-surface-50">SVM (RBF)</strong> finds a non-linear boundary in kernel space; different inductive bias from trees. <strong className="font-medium text-surface-50">K-Nearest Neighbors</strong> is instance-based: no model at all, just similarity lookup. <strong className="font-medium text-surface-50">Gaussian Naive Bayes</strong> is probabilistic: fast, assumes feature independence, useful as a calibrated baseline.</p>
          <p><strong className="font-medium text-surface-50">Accuracy</strong> is the overall correct prediction rate. <strong className="font-medium text-surface-50">Precision</strong> measures how many predicted acquisitions were actually acquired. <strong className="font-medium text-surface-50">Recall</strong> measures how many actual acquisitions the model caught. <strong className="font-medium text-surface-50">F1</strong> is the harmonic mean of precision and recall. <strong className="font-medium text-surface-50">ROC-AUC</strong> measures the model&apos;s ability to distinguish between outcomes across all thresholds.</p>
        </div>
      </Section>
    </div>
  );
}
