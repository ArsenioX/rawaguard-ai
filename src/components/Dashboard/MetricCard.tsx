
import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  subtitle: string;
  value: string | number;
  unit: string;
  icon: LucideIcon;
  accent: string;
  note: string;
}

export default function MetricCard({
  title,
  subtitle,
  value,
  unit,
  icon: Icon,
  accent,
  note,
}: MetricCardProps) {
  return (
    <div className="panel min-w-0 p-4 transition-colors hover:border-slate-600">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[12px] font-semibold text-slate-200">
            {title}
          </p>

          <p className="mt-1 text-[10px] text-slate-500">
            {subtitle}
          </p>
        </div>

        <div className={`rounded-md p-2 ${accent}`}>
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>

      <div className="mt-5 flex items-baseline gap-2">
        <span className="font-mono text-[28px] font-semibold tracking-tight text-white">
          {value}
        </span>

        <span className="text-xs text-slate-400">
          {unit}
        </span>
      </div>

      <div className="mt-3 border-t border-slate-800 pt-2">
        <p className="text-[10px] text-slate-500">
          {note}
        </p>
      </div>
    </div>
  );
}
