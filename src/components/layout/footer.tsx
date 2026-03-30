import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/[0.03]">
      <div className="mx-auto max-w-[1200px] px-8 py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-6">
            <span className="text-xs text-[#555]">
              © 2026 Version.0 Labs
            </span>
            <span className="text-xs text-[#333]">·</span>
            <span className="text-xs text-[#555]">
              Data sourced from Crunchbase
            </span>
          </div>
          <div className="flex items-center gap-6">
            <Link
              href="/methodology"
              className="text-xs text-[#555] hover:text-[#1D9E75] transition-colors duration-200"
            >
              Methodology
            </Link>
            <Link
              href="/ethics"
              className="text-xs text-[#555] hover:text-[#1D9E75] transition-colors duration-200"
            >
              Ethics
            </Link>
            <a
              href="https://vzerolabs.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#555] hover:text-[#1D9E75] transition-colors duration-200"
            >
              Built by Version.0 Labs ↗
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
