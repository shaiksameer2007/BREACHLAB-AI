import type { ReactNode } from 'react';
import type { IncidentStatus, Severity } from '../../types/incident';

type BadgeTone = 'blue' | 'emerald' | 'amber' | 'red' | 'slate';

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  blue: 'border-blue-500/35 bg-blue-500/10 text-blue-300',
  emerald: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300',
  amber: 'border-amber-500/35 bg-amber-500/10 text-amber-300',
  red: 'border-red-500/35 bg-red-500/10 text-red-300',
  slate: 'border-slate-700 bg-slate-800/80 text-slate-300',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  blue: 'bg-blue-400',
  emerald: 'bg-emerald-400',
  amber: 'bg-amber-400',
  red: 'bg-red-400',
  slate: 'bg-slate-400',
};

export function Badge({ children, tone = 'slate', dot = false, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide ${TONE_CLASSES[tone]} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`} />}
      {children}
    </span>
  );
}

const SEVERITY_MAP: Record<Severity, { label: string; tone: BadgeTone }> = {
  critical: { label: 'CRITICAL', tone: 'red' },
  high: { label: 'HIGH', tone: 'amber' },
  medium: { label: 'MEDIUM', tone: 'blue' },
  low: { label: 'LOW', tone: 'slate' },
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  const cfg = SEVERITY_MAP[severity];
  return (
    <Badge tone={cfg.tone} dot className="font-mono text-[11px]">
      {cfg.label}
    </Badge>
  );
}

const STATUS_MAP: Record<IncidentStatus, { label: string; tone: BadgeTone }> = {
  active: { label: 'Active Incident', tone: 'red' },
  investigating: { label: 'Investigating', tone: 'amber' },
  contained: { label: 'Contained', tone: 'blue' },
  resolved: { label: 'Resolved', tone: 'emerald' },
};

export function StatusBadge({ status }: { status: IncidentStatus }) {
  const cfg = STATUS_MAP[status];
  return (
    <Badge tone={cfg.tone} dot>
      {cfg.label}
    </Badge>
  );
}
