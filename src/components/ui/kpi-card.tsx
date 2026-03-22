interface KpiCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: number;
    label: string;
  };
}

export function KpiCard({ label, value, subtitle, trend }: KpiCardProps) {
  return (
    <div className="rounded-xl bg-[#141414] p-6">
      <p className="text-xs font-medium uppercase tracking-wider text-surface-400">
        {label}
      </p>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-surface-50">
        {value}
      </p>
      {subtitle && (
        <p className="mt-1 text-sm text-surface-400">{subtitle}</p>
      )}
      {trend && (
        <p
          className={`mt-2 text-xs font-medium ${
            trend.value >= 0 ? "text-[#1D9E75]" : "text-surface-400"
          }`}
        >
          {trend.value >= 0 ? "↑" : "↓"} {Math.abs(trend.value)}%{" "}
          <span className="text-surface-400">{trend.label}</span>
        </p>
      )}
    </div>
  );
}
