import Link from "next/link";

const stats = {
  companies: "54,294",
  funding: "$2.1T",
  countries: "115",
  markets: "753",
};

export default function Home() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center px-8 py-32">
        {/* V0 Logo Mark */}
        <svg
          width="120"
          height="120"
          viewBox="200 380 620 450"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-10 opacity-70"
        >
          <path d="M586.923 459.554C609.946 449.555 637.144 459.733 664.359 485.068C691.346 510.191 716.916 549.036 735.76 592.427C754.633 635.883 767.393 682.92 769.108 721.633C770.846 760.861 761.25 789.048 738.519 798.919C715.903 808.741 690.925 796.567 665.609 768.433C640.603 740.642 617.047 699.069 598.114 655.472C579.149 611.803 564.306 567.351 560.527 531.253C556.709 494.776 564.321 469.369 586.923 459.554Z" fill="white" stroke="white" strokeWidth="10"/>
          <path d="M338.834 758.571L215.548 498.293L271.818 418.527L436.199 765.564L338.834 758.571Z" fill="white" stroke="white" strokeWidth="6"/>
          <path d="M496.988 683.658L373.702 423.38L276.337 416.387L440.718 763.424L496.988 683.658Z" fill="#0A0A0A"/>
          <path d="M568.006 436.462L456.797 596.47L497.893 683.229L664.897 444.787L568.006 436.462Z" fill="white" stroke="white" strokeWidth="6"/>
          <path d="M798 769.5L740.5 802.5V764L798 769.5Z" fill="white" stroke="white" strokeWidth="2"/>
          <path d="M793.781 569.771C830.064 653.318 843.253 751.459 793.937 772.876C744.621 794.294 690.111 717.212 653.827 633.665C617.544 550.118 596.317 462.056 645.633 440.638C694.949 419.221 757.497 486.224 793.781 569.771Z" fill="#0A0A0A"/>
        </svg>

        <p className="text-xs font-medium uppercase tracking-[0.3em] text-[#888]">
          VZero Labs
        </p>
        <h1 className="mt-6 max-w-3xl text-center text-5xl font-light tracking-tight text-[#FAFAFA] sm:text-7xl">
          Funding Intelligence
        </h1>
        <p className="mt-6 max-w-lg text-center text-lg font-light text-[#888] leading-relaxed">
          Global startup funding data, analyzed. Explore trends, predict
          outcomes, and discover patterns across {stats.companies} companies.
        </p>

        <div className="mt-12 flex gap-4">
          <Link
            href="/dashboard"
            className="rounded-xl bg-[#1D9E75] px-6 py-3 text-sm font-medium text-[#003827] transition-colors duration-200 hover:bg-[#3ace96]"
          >
            Explore Dashboard
          </Link>
          <Link
            href="/insights/predict"
            className="rounded-xl bg-[#2A2A2A] px-6 py-3 text-sm font-medium text-[#FAFAFA] transition-colors duration-200 hover:bg-[#333]"
          >
            Predict Success
          </Link>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-[#141414]">
        <div className="mx-auto grid max-w-[1200px] grid-cols-2 sm:grid-cols-4">
          {[
            { label: "Companies", value: stats.companies },
            { label: "Total Funding", value: stats.funding },
            { label: "Countries", value: stats.countries },
            { label: "Markets", value: stats.markets },
          ].map((stat) => (
            <div key={stat.label} className="px-8 py-8 text-center">
              <p className="text-3xl font-semibold tracking-tight text-[#FAFAFA]">{stat.value}</p>
              <p className="mt-2 text-xs font-medium uppercase tracking-wider text-[#888]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Two sections */}
      <section className="mx-auto max-w-[1200px] px-8 py-24">
        <div className="grid gap-6 md:grid-cols-2">
          <Link href="/dashboard" className="group rounded-xl bg-[#141414] p-8 transition-all duration-200 hover:bg-[#1C1B1B]">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Business Intelligence</p>
            <h2 className="mt-4 text-xl font-semibold text-[#FAFAFA] group-hover:text-[#1D9E75] transition-colors duration-200">Dashboard</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#888] font-light">Interactive visualizations of funding trends, sector performance, geographic distribution, and investment stage analysis.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["Trends", "Sectors", "Geography", "Stages"].map((tag) => (
                <span key={tag} className="rounded-full bg-[#1D9E75]/10 px-3 py-1 text-xs text-[#1D9E75]">{tag}</span>
              ))}
            </div>
          </Link>
          <Link href="/insights/predict" className="group rounded-xl bg-[#141414] p-8 transition-all duration-200 hover:bg-[#1C1B1B]">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#1D9E75]">Data Mining</p>
            <h2 className="mt-4 text-xl font-semibold text-[#FAFAFA] group-hover:text-[#1D9E75] transition-colors duration-200">Insights</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#888] font-light">ML-powered predictions, market clustering, and association rule mining to surface hidden patterns in startup success.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["Prediction", "Clustering", "Association Rules"].map((tag) => (
                <span key={tag} className="rounded-full bg-[#1D9E75]/10 px-3 py-1 text-xs text-[#1D9E75]">{tag}</span>
              ))}
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
