import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  accentColor?: 'sky' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'violet';
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtext,
  icon: Icon,
  trend,
}) => {
  return (
    <div className="bg-white border border-[#DBEAFE] rounded-xl p-4 transition-colors hover:border-slate-300">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500 truncate">{title}</span>
        <Icon className="w-4 h-4 text-slate-400 shrink-0" />
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="text-2xl font-semibold tabular-nums text-slate-900 tracking-tight">
          {value}
        </span>
        {trend && (
          <span
            className={`text-[11px] font-medium px-1.5 py-0.5 rounded-md ${
              trend.isPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
            }`}
          >
            {trend.value}
          </span>
        )}
      </div>

      {subtext && <p className="mt-1 text-[11px] text-slate-400 truncate">{subtext}</p>}
    </div>
  );
};
