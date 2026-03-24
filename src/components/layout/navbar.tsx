"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navGroups = [
  {
    links: [
      { label: "Overview", href: "/dashboard", exact: true },
      { label: "Sectors", href: "/dashboard/sectors" },
      { label: "Geography", href: "/dashboard/geography" },
      { label: "Stages", href: "/dashboard/stages" },
    ],
  },
  {
    links: [
      { label: "Predict", href: "/insights/predict" },
      { label: "Clusters", href: "/insights/clusters" },
      { label: "Patterns", href: "/insights/patterns" },
      { label: "Outliers", href: "/insights/outliers" },
    ],
  },
  {
    links: [
      { label: "Warehouse", href: "/warehouse", exact: true },
      { label: "AI", href: "/ai" },
      { label: "Alerts", href: "/alerts" },
      { label: "Ethics", href: "/ethics" },
    ],
  },
];

export function Navbar() {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const linkClass = (href: string, exact?: boolean) =>
    `text-xs font-medium transition-colors duration-200 ${
      isActive(href, exact) ? "text-[#1D9E75]" : "text-[#888] hover:text-[#FAFAFA]"
    }`;

  return (
    <header className="fixed top-0 w-full z-50 bg-[#0A0A0A]/90 backdrop-blur-xl border-b border-white/[0.03]">
      <div className="mx-auto flex items-center justify-between px-8 py-5 max-w-[1200px]">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          {/* Replace with <img src="/logo.svg" className="h-8 opacity-90" /> once you have the Figma export */}
          <svg width="32" height="32" viewBox="200 380 620 450" xmlns="http://www.w3.org/2000/svg" className="opacity-90">
            <path d="M586.923 459.554C609.946 449.555 637.144 459.733 664.359 485.068C691.346 510.191 716.916 549.036 735.76 592.427C754.633 635.883 767.393 682.92 769.108 721.633C770.846 760.861 761.25 789.048 738.519 798.919C715.903 808.741 690.925 796.567 665.609 768.433C640.603 740.642 617.047 699.069 598.114 655.472C579.149 611.803 564.306 567.351 560.527 531.253C556.709 494.776 564.321 469.369 586.923 459.554Z" fill="white" stroke="white" strokeWidth="10"/>
            <path d="M338.834 758.571L215.548 498.293L271.818 418.527L436.199 765.564L338.834 758.571Z" fill="white" stroke="white" strokeWidth="6"/>
            <path d="M496.988 683.658L373.702 423.38L276.337 416.387L440.718 763.424L496.988 683.658Z" fill="#0A0A0A"/>
            <path d="M568.006 436.462L456.797 596.47L497.893 683.229L664.897 444.787L568.006 436.462Z" fill="white" stroke="white" strokeWidth="6"/>
            <path d="M798 769.5L740.5 802.5V764L798 769.5Z" fill="white" stroke="white" strokeWidth="2"/>
            <path d="M793.781 569.771C830.064 653.318 843.253 751.459 793.937 772.876C744.621 794.294 690.111 717.212 653.827 633.665C617.544 550.118 596.317 462.056 645.633 440.638C694.949 419.221 757.497 486.224 793.781 569.771Z" fill="#0A0A0A"/>
          </svg>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {navGroups.map((group, gi) => (
            <div key={gi} className="flex items-center gap-5">
              {gi > 0 && <span className="h-3 w-px bg-white/[0.06]" />}
              {group.links.map((item: any) => (
                <Link key={item.href} href={item.href} className={linkClass(item.href, item.exact)}>
                  {item.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <a href="https://vzerolabs.ai" target="_blank" rel="noopener noreferrer"
          className="text-xs text-[#888] font-medium transition-colors duration-200 hover:text-[#FAFAFA] shrink-0">
          vzerolabs.ai ↗
        </a>
      </div>
    </header>
  );
}
