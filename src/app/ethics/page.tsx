import { Section } from "@/components/ui/section";

export default function EthicsPage() {
  return (
    <div>
      <Section title="Ethics & Privacy" subtitle="Responsible use of funding intelligence data">
        <div className="max-w-3xl space-y-12">

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Data Source & Consent</h3>
            <p className="mt-4 text-sm font-light leading-relaxed text-[#888]">
              This platform uses the Crunchbase Startup Investments dataset: a publicly available dataset of startup funding records. All data points (company names, funding amounts, geographic locations) were voluntarily disclosed by the companies through Crunchbase&apos;s public API or direct submissions. No private or scraped data is used.
            </p>
            <p className="mt-3 text-sm font-light leading-relaxed text-[#888]">
              However, &quot;publicly available&quot; does not mean &quot;free of ethical obligations.&quot; Aggregated funding data can reveal competitive intelligence about markets and regions. We present this data for educational and analytical purposes, not for targeted competitive action against specific companies.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Bias & Representation</h3>
            <p className="mt-4 text-sm font-light leading-relaxed text-[#888]">
              The Crunchbase dataset has significant biases that affect every analysis on this platform:
            </p>
            <div className="mt-4 space-y-3">
              {[
                { bias: "Geographic bias", detail: "53% of companies are US-based. Funding ecosystems in Africa, Southeast Asia, and South America are heavily underrepresented. Our geographic maps and country comparisons reflect Crunchbase's coverage, not global reality." },
                { bias: "Survivorship bias", detail: "Companies that never raised venture funding or closed before being tracked aren't in the dataset. The ~41K 'operating' companies are disproportionately VC-backed survivors." },
                { bias: "Temporal bias", detail: "The dataset covers companies founded through ~2014. Post-2014 funding dynamics (crypto, AI boom, COVID effects) are not represented." },
                { bias: "Size bias", detail: "Smaller companies and bootstrapped startups are underrepresented. Crunchbase skews toward VC-funded companies, creating a distorted picture of entrepreneurship." },
                { bias: "Label bias", detail: "The 'acquired' = success framing ignores acqui-hires (fire-sale acquisitions), and 'operating' doesn't distinguish between thriving and zombie companies." },
              ].map((item) => (
                <div key={item.bias} className="rounded-xl bg-[#141414] p-5">
                  <h4 className="text-sm font-medium text-surface-50">{item.bias}</h4>
                  <p className="mt-2 text-sm font-light leading-relaxed text-[#888]">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Predictive Model Ethics</h3>
            <p className="mt-4 text-sm font-light leading-relaxed text-[#888]">
              The prediction tool estimates acquisition probability based on historical patterns. This raises several concerns:
            </p>
            <div className="mt-4 space-y-3">
              {[
                { concern: "Self-fulfilling prophecies", detail: "If investors use a tool like this, low-predicted startups may receive less funding, making the prediction true for the wrong reasons. We explicitly state that predictions are statistical correlations, not causal guarantees." },
                { concern: "Feature encoding bias", detail: "The model encodes market and country as features. This means it can learn and perpetuate geographic and sector biases from historical data, e.g., penalizing companies from underrepresented regions." },
                { concern: "Transparency", detail: "We show feature importances, model metrics, and confusion matrices. Users can see exactly what the model weighs and where it fails. No black-box predictions." },
                { concern: "Not financial advice", detail: "This tool is educational. It should not be used as the sole basis for investment, hiring, or business decisions." },
              ].map((item) => (
                <div key={item.concern} className="rounded-xl bg-[#141414] p-5">
                  <h4 className="text-sm font-medium text-surface-50">{item.concern}</h4>
                  <p className="mt-2 text-sm font-light leading-relaxed text-[#888]">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">AI Chatbot Ethics</h3>
            <p className="mt-4 text-sm font-light leading-relaxed text-[#888]">
              The AI Analyst chatbot uses Google&apos;s Gemini model to answer questions about the dataset. It operates under strict constraints: it can only reference data from this platform, it cannot access external information, and it does not store conversation history. All queries are processed client-side: no data leaves the browser except to the Gemini API.
            </p>
            <p className="mt-3 text-sm font-light leading-relaxed text-[#888]">
              The chatbot may generate plausible-sounding but incorrect analysis. Its responses should be verified against the actual charts and tables on the platform. The system prompt constrains it to cite specific numbers, but hallucination remains a risk with any LLM.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Privacy</h3>
            <p className="mt-4 text-sm font-light leading-relaxed text-[#888]">
              This platform collects no user data. There are no cookies, no analytics, no tracking scripts. The site is deployed as a static export: every interaction happens in your browser. The only external request is the chatbot calling the Gemini API, which processes queries under Google&apos;s standard API terms.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Social Impact of BI Tools</h3>
            <p className="mt-4 text-sm font-light leading-relaxed text-[#888]">
              Business intelligence platforms like this one democratize access to data that was historically available only to venture capital firms with expensive Crunchbase Pro subscriptions. This is broadly positive: students, researchers, and bootstrapped founders can now analyze funding patterns.
            </p>
            <p className="mt-3 text-sm font-light leading-relaxed text-[#888]">
              But democratization also means more people can act on the same signals, potentially increasing herd behavior in already-concentrated markets. The concentration of startup funding in a handful of sectors and geographies is a real problem, and tools that surface these patterns could reinforce rather than correct them.
            </p>
          </div>

        </div>
      </Section>
    </div>
  );
}
