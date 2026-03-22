"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const dashboardLinks = [
  { label: "Overview", href: "/dashboard", exact: true },
  { label: "Sectors", href: "/dashboard/sectors", exact: false },
  { label: "Geography", href: "/dashboard/geography", exact: false },
  { label: "Stages", href: "/dashboard/stages", exact: false },
];

const insightLinks = [
  { label: "Predict", href: "/insights/predict", exact: false },
  { label: "Clusters", href: "/insights/clusters", exact: false },
  { label: "Patterns", href: "/insights/patterns", exact: false },
];

export function Navbar() {
  const pathname = usePathname();

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const linkClass = (href: string, exact: boolean) =>
    `text-xs font-medium transition-colors duration-200 ${
      isActive(href, exact)
        ? "text-[#1D9E75]"
        : "text-[#555] hover:text-[#FAFAFA]"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-8">
        <Link href="/" className="flex items-center gap-3">
          <svg width="24" height="24" viewBox="200 380 620 450" xmlns="http://www.w3.org/2000/svg" className="opacity-80">
            <path d="M586.923 459.554C609.946 449.555 637.144 459.733 664.359 485.068C691.346 510.191 716.916 549.036 735.76 592.427C754.633 635.883 767.393 682.92 769.108 721.633C770.846 760.861 761.25 789.048 738.519 798.919C715.903 808.741 690.925 796.567 665.609 768.433C640.603 740.642 617.047 699.069 598.114 655.472C579.149 611.803 564.306 567.351 560.527 531.253C556.709 494.776 564.321 469.369 586.923 459.554Z" fill="white" stroke="white" strokeWidth="10"/>
            <path d="M338.834 758.571L215.548 498.293L271.818 418.527L436.199 765.564L338.834 758.571Z" fill="white" stroke="white" strokeWidth="6"/>
            <path d="M496.988 683.658L373.702 423.38L276.337 416.387L440.718 763.424L496.988 683.658Z" fill="#0A0A0A"/>
            <path d="M568.006 436.462L456.797 596.47L497.893 683.229L664.897 444.787L568.006 436.462Z" fill="white" stroke="white" strokeWidth="6"/>
            <path d="M798 769.5L740.5 802.5V764L798 769.5Z" fill="white" stroke="white" strokeWidth="2"/>
            <path d="M793.781 569.771C830.064 653.318 843.253 751.459 793.937 772.876C744.621 794.294 690.111 717.212 653.827 633.665C617.544 550.118 596.317 462.056 645.633 440.638C694.949 419.221 757.497 486.224 793.781 569.771Z" fill="#0A0A0A"/>
          </svg>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold tracking-tight text-[#FAFAFA]">V0 Labs</span>
            <span className="text-[#333] text-xs">·</span>
            <span className="text-sm text-[#888]">Funding Intelligence</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {dashboardLinks.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass(item.href, item.exact)}>{item.label}</Link>
          ))}
          <span className="h-3 w-px bg-[#333]" />
          {insightLinks.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass(item.href, item.exact)}>{item.label}</Link>
          ))}
          <span className="h-3 w-px bg-[#333]" />
          <Link href="/methodology" className={linkClass("/methodology", false)}>Methodology</Link>
        </nav>

        <a href="https://vzerolabs.ai" target="_blank" rel="noopener noreferrer"
          className="text-xs text-[#555] transition-colors duration-200 hover:text-[#1D9E75]">
          vzerolabs.ai ↗
        </a>
      </div>
    </header>
  );
}
