import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/[0.03]">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between px-8 py-10">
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
          <a
            href="https://vzerolabs.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#555] hover:text-[#1D9E75] transition-colors duration-200"
          >
            vzerolabs.ai ↗
          </a>
        </div>
      </div>
    </footer>
  );
}
