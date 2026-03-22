export const FEATURE_NAMES: Record<string, string> = {
  funding_total_usd: "Total Funding (USD)",
  market_encoded: "Market",
  time_to_first_funding: "Time to First Funding",
  founded_year: "Year Founded",
  venture: "Venture Round Amount",
  funding_age_days: "Company Age at Funding",
  country_encoded: "Country",
  funding_rounds: "Number of Rounds",
  round_A: "Series A Amount",
  seed: "Seed Amount",
  round_B: "Series B Amount",
  total_funding_types: "Funding Type Count",
  round_C: "Series C Amount",
  has_venture: "Has Venture Funding",
  angel: "Angel Amount",
  round_D: "Series D Amount",
  has_seed: "Has Seed Funding",
  has_angel: "Has Angel Funding",
  round_E: "Series E Amount",
  round_F: "Series F Amount",
};

export function featureName(raw: string): string {
  return FEATURE_NAMES[raw] || raw.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
