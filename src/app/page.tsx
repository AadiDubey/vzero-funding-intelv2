import Link from "next/link";

const stats = {
  companies: "54,294",
  funding: "$2.1T",
  countries: "113",
  markets: "753",
};

export default function Home() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center px-8 py-24">
        <img src="/logo-mark.svg" alt="Version.0 Labs" className="h-32 md:h-40 mb-10" />
        <h1 className="max-w-3xl text-center text-4xl font-light tracking-tight text-[#FAFAFA] sm:text-6xl">
          Funding Intelligence
        </h1>
        <p className="mt-6 max-w-lg text-center text-lg font-light text-[#888] leading-relaxed">
          Global startup funding data, analyzed. {stats.companies} companies across {stats.countries} countries.
        </p>
        <div className="mt-10 flex gap-4">
          <Link href="/dashboard" className="rounded-xl bg-[#1D9E75] px-6 py-3 text-sm font-medium text-[#003827] transition-colors duration-200 hover:bg-[#3ace96]">
            Explore Dashboard
          </Link>
          <Link href="/ai" className="rounded-xl bg-[#2A2A2A] px-6 py-3 text-sm font-medium text-[#FAFAFA] transition-colors duration-200 hover:bg-[#333]">
            Ask AI Analyst
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-[#141414]">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 sm:grid-cols-4">
          {[
            { label: "Companies", value: stats.companies },
            { label: "Total Funding", value: stats.funding },
            { label: "Countries", value: stats.countries },
            { label: "Markets", value: stats.markets },
          ].map((stat) => (
            <div key={stat.label} className="px-8 py-6 text-center">
              <p className="text-2xl font-semibold tracking-tight text-[#FAFAFA]">{stat.value}</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#888]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature grid */}
      <section className="mx-auto max-w-[1200px] px-8 py-16">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { title: "Dashboard", href: "/dashboard", tag: "BI", desc: "Funding trends, sector analysis, geographic distribution" },
            { title: "ML Insights", href: "/insights", tag: "Data Mining", desc: "Classification, clustering, association rules, outlier detection" },
            { title: "Data Warehouse", href: "/warehouse", tag: "OLAP", desc: "Star schema, OLAP cube explorer, ETL pipeline" },
            { title: "AI Analyst", href: "/ai", tag: "GenAI", desc: "Ask questions about the data. Powered by Gemini" },
            { title: "Alerts", href: "/alerts", tag: "KPIs", desc: "Automated threshold monitoring and event-driven alerts" },
            { title: "Ethics", href: "/ethics", tag: "Privacy", desc: "Bias analysis, model ethics, data privacy" },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="group rounded-xl bg-[#141414] p-6 transition-all duration-200 hover:bg-[#1C1B1B]">
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#1D9E75]">{item.tag}</span>
              <h3 className="mt-2 text-base font-medium text-[#FAFAFA] group-hover:text-[#1D9E75] transition-colors duration-200">{item.title}</h3>
              <p className="mt-2 text-sm font-light text-[#888]">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
