import { Section } from "@/components/ui/section";

export default function MethodologyPage() {
  return (
    <div>
      <Section title="Methodology" subtitle="Data sources, preprocessing, and model details">
        <div className="max-w-3xl space-y-14">
          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Dataset</h3>
            <p className="mt-4 text-sm leading-relaxed text-surface-400 font-light">
              This analysis uses the Crunchbase Startup Investments dataset
              containing 54,294 companies across 115 countries and 753 markets.
              The dataset includes company status (operating, acquired, closed),
              total funding amounts, individual funding round amounts (Seed
              through Round H), geographic information, and founding dates.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Data Preprocessing</h3>
            <p className="mt-4 text-sm leading-relaxed text-surface-400 font-light">
              Preprocessing steps include: cleaning funding amounts (removing
              formatting artifacts and handling missing values encoded as
              dashes), dropping records with missing status labels (~6,170
              rows), feature engineering (funding age, time to first funding,
              round progression indicators, funding type flags), label encoding
              of categorical variables (market, country), and standardization of
              numerical features for clustering.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Classification — Success Prediction</h3>
            <p className="mt-4 text-sm leading-relaxed text-surface-400 font-light">
              Seven classification models were trained to predict startup
              outcome (acquired vs. closed) using ~5,500 labeled samples:
              Logistic Regression (linear baseline), Decision Tree
              (interpretable single tree), Random Forest (variance-reduced
              ensemble), XGBoost (sequential gradient boosting), SVM with
              RBF kernel (non-linear boundary), K-Nearest Neighbors
              (instance-based), and Gaussian Naive Bayes (probabilistic).
              Class imbalance (60:40 ratio) was addressed using SMOTE
              oversampling. Models were evaluated using stratified 5-fold
              cross-validation with accuracy, precision, recall, F1-score,
              and ROC-AUC as metrics. Feature importances were extracted
              from the best-performing model.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Clustering — Market Segmentation</h3>
            <p className="mt-4 text-sm leading-relaxed text-surface-400 font-light">
              K-Means clustering was applied to market-level aggregates
              including total funding volume, average deal size, number of
              companies, success rate, and funding round distribution. The
              optimal number of clusters was determined using the elbow method
              and silhouette scores. Each cluster was characterized by its
              dominant traits and assigned a descriptive label.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Association Rules — Pattern Mining</h3>
            <p className="mt-4 text-sm leading-relaxed text-surface-400 font-light">
              The Apriori algorithm was applied to binarized transaction data to
              discover co-occurrence patterns between funding types, markets,
              geographies, and outcomes. Minimum support was set at 1% and
              minimum confidence at 50%. Rules were ranked by lift to identify
              the most significant non-trivial patterns.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Limitations</h3>
            <p className="mt-4 text-sm leading-relaxed text-surface-400 font-light">
              The dataset covers companies founded up to 2014. Funding amounts
              may be incomplete for some companies. The success/failure labels
              (acquired/closed) represent a simplified view of startup outcomes
              — many &quot;operating&quot; companies may eventually succeed or
              fail. The Crunchbase data has a US-centric bias (~53% of entries)
              which may affect the generalizability of geographic findings.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Tools & Libraries</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                "Python 3.11",
                "pandas",
                "scikit-learn",
                "XGBoost",
                "mlxtend",
                "matplotlib",
                "seaborn",
                "Next.js 14",
                "TypeScript",
                "Tailwind CSS",
                "Recharts",
                "Vercel",
              ].map((tool) => (
                <span
                  key={tool}
                  className="rounded-full bg-[#1C1B1B] px-3 py-1 text-xs text-surface-400"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
