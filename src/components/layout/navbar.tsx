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
          <img src="/logo.svg" alt="V0 Labs" className="h-10 opacity-90" />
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
