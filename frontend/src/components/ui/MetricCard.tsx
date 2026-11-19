import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number | null | undefined;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    positive?: boolean;
    neutral?: boolean;
  };
  variant?: 'default' | 'accent' | 'fraud' | 'legit';
  loading?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtitle,
  icon,
  trend,
  variant = 'default',
  loading = false,
}) => {
  const valueStyles = {
    default: 'text-slate-100',
    accent: 'text-sky-400',
    fraud: 'text-rose-400',
    legit: 'text-emerald-400',
  };

  const displayValue = value === null || value === undefined || value === '' ? '—' : value;

  return (
    <div className="bg-[#111724] border border-slate-800/80 rounded-xl p-5 transition-all duration-150 hover:border-slate-700/80 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-400 tracking-normal">
          {label}
        </span>
        {icon && (
          <span className="text-slate-500 shrink-0">
            {icon}
          </span>
        )}
      </div>

      <div className="mt-3">
        {loading ? (
          <div className="h-8 w-24 bg-slate-800/50 rounded animate-pulse" />
        ) : (
          <div className="flex items-baseline gap-2">
            <span
              className={`${
                typeof displayValue === 'string' && displayValue.length > 13
                  ? 'text-lg sm:text-xl'
                  : 'text-2xl'
              } font-semibold tracking-tight font-mono tabular-nums ${valueStyles[variant]}`}
            >
              {displayValue}
            </span>
            {trend && (
              <span
                className={`text-xs font-medium ${
                  trend.neutral
                    ? 'text-slate-400'
                    : trend.positive
                    ? 'text-emerald-400'
                    : 'text-rose-400'
                }`}
              >
                {trend.value}
              </span>
            )}
          </div>
        )}

        {subtitle && (
          <p className="text-xs text-slate-500 mt-1 line-clamp-1">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};
