// Core data types matching Python pipeline output

export interface OverviewStats {
  total_companies: number;
  total_funding: number;
  total_acquired: number;
  total_closed: number;
  total_operating: number;
  countries: number;
  markets: number;
  success_rate: number;
  median_funding: number;
  avg_funding: number;
}

export interface MarketData {
  market: string;
  count: number;
  total_funding: number;
  avg_funding: number;
  success_rate: number;
  acquired: number;
  closed: number;
  operating: number;
}

export interface CountryData {
  country_code: string;
  country_name: string;
  count: number;
  total_funding: number;
  avg_funding: number;
  success_rate: number;
}

export interface YearData {
  year: number;
  count: number;
  total_funding: number;
  acquired: number;
  closed: number;
  operating: number;
}

export interface StageData {
  stage: string;
  companies_reached: number;
  avg_amount: number;
  total_amount: number;
}

export interface FundingDistribution {
  bucket: string;
  count: number;
  percentage: number;
}

// ML Model outputs

export interface ClassificationMetrics {
  model_name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  roc_auc: number;
  confusion_matrix: number[][];
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

export interface PredictionInput {
  market: string;
  country: string;
  funding_bucket: string;
  rounds: number;
}

export interface PredictionResult {
  probability_acquired: number;
  probability_closed: number;
  key_factors: string[];
}

export interface ClusterResult {
  cluster_id: number;
  cluster_name: string;
  description: string;
  markets: string[];
  avg_funding: number;
  success_rate: number;
  count: number;
  center: { x: number; y: number };
}

export interface AssociationRule {
  antecedents: string[];
  consequents: string[];
  support: number;
  confidence: number;
  lift: number;
}

// Dashboard aggregate — everything the frontend needs
export interface DashboardData {
  overview: OverviewStats;
  by_market: MarketData[];
  by_country: CountryData[];
  by_year: YearData[];
  by_stage: StageData[];
  funding_distribution: FundingDistribution[];
}

export interface InsightsData {
  classification: {
    models: ClassificationMetrics[];
    feature_importances: FeatureImportance[];
    best_model: string;
  };
  clusters: ClusterResult[];
  association_rules: AssociationRule[];
  prediction_lookup: Record<string, PredictionResult>;
}
