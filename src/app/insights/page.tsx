import Link from "next/link";
import { Section } from "@/components/ui/section";

export default function InsightsPage() {
  return (
    <div>
      <Section title="ML Insights" subtitle="Data mining models applied to startup funding data">
        <p className="max-w-3xl text-sm font-light leading-relaxed text-surface-400 mb-10">
          Three machine learning approaches are applied to the Crunchbase dataset: classification to predict startup outcomes, clustering to segment markets by funding behavior, and association rule mining to discover hidden patterns. Each model is trained on real funding data and validated using standard ML metrics.
        </p>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Success Prediction",
              href: "/insights/predict",
              desc: "Seven classifiers (Logistic Regression through XGBoost) trained on 5,500 labeled startup outcomes. Input a startup profile and see the predicted probability of acquisition vs. closure.",
            },
            {
              title: "Market Clusters",
              href: "/insights/clusters",
              desc: "K-Means clustering groups 190+ markets by funding volume, deal size, success rate, and round progression. PCA reduces these dimensions to a 2D scatter plot for visual exploration.",
            },
            {
              title: "Funding Patterns",
              href: "/insights/patterns",
              desc: "Apriori algorithm discovers co-occurrence rules — e.g., startups in X market with Y funding type are Z× more likely to get acquired. Minimum support 1%, minimum confidence 50%.",
            },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="group rounded-xl bg-[#141414] p-6 transition-all duration-200 hover:bg-[#1C1B1B]">
              <h3 className="font-medium text-surface-50 group-hover:text-[#1D9E75] transition-colors duration-200">{item.title}</h3>
              <p className="mt-3 text-sm font-light leading-relaxed text-surface-400">{item.desc}</p>
            </Link>
          ))}
        </div>
      </Section>
    </div>
  );
}
