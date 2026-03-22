"use client";

import { useState } from "react";
import { Section } from "@/components/ui/section";
import rulesData from "@/data/association_rules.json";

function humanizeTag(tag: string): string {
  return tag
    .replace("market:", "in ")
    .replace("country:", "based in ")
    .replace("has:venture_funding", "has venture funding")
    .replace("has:seed_funding", "has seed funding")
    .replace("has:angel_funding", "has angel funding")
    .replace("has:", "has ")
    .replace("reached:", "reached ")
    .replace("funding:", "raised ")
    .replace("status:acquired", "was acquired")
    .replace("status:closed", "closed down")
    .replace("status:operating", "is still operating");
}

function humanizeRule(rule: any): string {
  const conditions = rule.antecedents.map(humanizeTag).join(", ");
  const outcome = rule.consequents.map(humanizeTag).join(" and ");
  return `Startups that ${conditions} → ${outcome}`;
}

export default function PatternsPage() {
  const rules = rulesData as any[];
  const [filter, setFilter] = useState<string>("all");

  const filtered = filter === "all"
    ? rules
    : rules.filter((r) => r.consequents.some((c: string) => c.includes(filter)));

  return (
    <div>
      <Section title="Funding Patterns" subtitle="Hidden relationships in startup outcomes, surfaced by the Apriori algorithm">
        <div className="max-w-3xl space-y-4 text-sm font-light leading-relaxed text-surface-400 mb-10">
          <p>Association rule mining finds co-occurrence patterns: if a startup has traits A and B, how often does outcome C follow? These aren&apos;t causal claims — they&apos;re statistical regularities in the data.</p>
          <p>Each rule has three metrics. <strong className="font-medium text-surface-50">Support</strong> is how common the pattern is overall. <strong className="font-medium text-surface-50">Confidence</strong> is how often the outcome holds given the conditions. <strong className="font-medium text-surface-50">Lift</strong> tells you how much more likely this is than random chance — a lift of 2.0× means twice as likely.</p>
        </div>

        {/* Filter */}
        <div className="mb-8 flex gap-2">
          {["all", "acquired", "closed", "operating"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-200 ${
                filter === f
                  ? "bg-[#1D9E75] text-[#003827]"
                  : "bg-[#1C1B1B] text-surface-400 hover:text-surface-50"
              }`}
            >
              {f === "all" ? "All Rules" : `→ ${f}`}
            </button>
          ))}
        </div>

        {/* Rules as readable cards */}
        <div className="space-y-4">
          {filtered.map((rule: any, i: number) => (
            <div key={i} className="rounded-xl bg-[#141414] p-6">
              <p className="text-sm font-light leading-relaxed text-surface-50">
                {humanizeRule(rule)}
              </p>
              <div className="mt-4 flex flex-wrap gap-6 text-xs text-surface-400">
                <div>
                  <span className="text-surface-500">Support</span>{" "}
                  <span className="ml-1 text-surface-300">{(rule.support * 100).toFixed(1)}%</span>
                </div>
                <div>
                  <span className="text-surface-500">Confidence</span>{" "}
                  <span className="ml-1 text-surface-300">{(rule.confidence * 100).toFixed(1)}%</span>
                </div>
                <div>
                  <span className="text-surface-500">Lift</span>{" "}
                  <span className={`ml-1 font-medium ${rule.lift > 1.5 ? "text-[#1D9E75]" : rule.lift > 1.2 ? "text-[#D4A04A]" : "text-surface-400"}`}>
                    {rule.lift.toFixed(2)}×
                  </span>
                </div>
              </div>
              {/* Raw tags for reference */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {rule.antecedents.map((a: string) => (
                  <span key={a} className="rounded-full bg-[#1C1B1B] px-2.5 py-0.5 text-xs text-surface-500">{a}</span>
                ))}
                <span className="text-surface-500 text-xs px-1">→</span>
                {rule.consequents.map((c: string) => (
                  <span key={c} className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    c.includes("acquired") ? "bg-[#1D9E75]/10 text-[#1D9E75]"
                    : c.includes("closed") ? "bg-surface-400/10 text-surface-400"
                    : "bg-[#1D9E75]/10 text-[#1D9E75]"
                  }`}>
                    {c.replace("status:", "")}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="mt-6 text-center text-sm font-light text-surface-400">No rules found for this filter.</p>
        )}
      </Section>
    </div>
  );
}
