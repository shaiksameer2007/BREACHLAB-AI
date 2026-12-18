import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  delta?: string;
  helper?: string;
  icon: ReactNode;
  accent?: 'blue' | 'red' | 'emerald' | 'amber';
}

const ACCENT_STYLES: Record<NonNullable<StatCardProps['accent']>, string> = {
  blue: 'border-blue-500/25 bg-blue-500/10 text-blue-400',
  red: 'border-red-500/25 bg-red-500/10 text-red-400',
  emerald: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400',
  amber: 'border-amber-500/25 bg-amber-500/10 text-amber-400',
};

const DELTA_STYLES: Record<NonNullable<StatCardProps['accent']>, string> = {
  blue: 'text-blue-300',
  red: 'text-red-300',
  emerald: 'text-emerald-300',
  amber: 'text-amber-300',
};

export function StatCard({
  label,
  value,
  delta,
  helper,
  icon,
  accent = 'blue',
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#0c1426] p-5 shadow-md shadow-black/20 transition-colors duration-150 hover:border-slate-700 hover:bg-[#0f1930]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-slate-50">
            {value}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${ACCENT_STYLES[accent]}`}
        >
          {icon}
        </div>
      </div>

      {(delta || helper) && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs">
          {delta ? (
            <span className={`font-medium ${DELTA_STYLES[accent]}`}>{delta}</span>
          ) : (
            <span />
          )}
          {helper && <span className="text-slate-400">{helper}</span>}
        </div>
      )}
    </div>
  );
}
