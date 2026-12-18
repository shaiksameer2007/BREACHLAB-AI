import { useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Lightbulb,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { NOVATECH_SCENARIO_INFO } from '../data/novatechSimulation';
import { getDiscoveredEvents } from '../engine/simulationEngine';
import type { SimulationState } from '../types/simulation';
import { AiAnalysisPanel } from '../components/report/AiAnalysisPanel';
import { Badge, SeverityBadge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';

interface IncidentReportPageProps {
  simulation: SimulationState;
  onResetSimulation: () => void;
}

const LESSONS_LEARNED = [
  'Single-factor or session-cookie phishing links allow rapid unauthorized sign-ins from unmanaged external devices unless phishing-resistant MFA is enforced.',
  'Early account disablement and session revocation prevent lateral browsing of sensitive SharePoint Finance and HR directories.',
  'DMARC enforcement and external domain spoofing warnings reduce employee exposure to lookalike invoice lures.',
];

const RECOMMENDED_IMPROVEMENTS: {
  priority: 'P1' | 'P2' | 'P3';
  title: string;
  detail: string;
}[] = [
  {
    priority: 'P1',
    title: 'Enforce FIDO2 / Phishing-Resistant MFA & Device Compliance',
    detail:
      'Block Cloud IdP logins from unmanaged devices lacking corporate MDM enrollment.',
  },
  {
    priority: 'P1',
    title: 'Enable DMARC p=reject & Lookalike Domain Blocking',
    detail:
      'Configure email gateway policies to quarantine external invoices impersonating NovaTech domains.',
  },
  {
    priority: 'P2',
    title: 'Restrict SharePoint Finance & HR Exports with Conditional DLP',
    detail:
      'Require managed endpoint compliance and step-up authentication before bulk downloads from sensitive vaults.',
  },
];

const PRIORITY_TONE: Record<'P1' | 'P2' | 'P3', 'red' | 'amber' | 'blue'> = {
  P1: 'red',
  P2: 'amber',
  P3: 'blue',
};

export function IncidentReportPage({
  simulation,
  onResetSimulation,
}: IncidentReportPageProps) {
  const [copied, setCopied] = useState(false);

  const discovered = getDiscoveredEvents(simulation);
  const investigatedCount = discovered.filter(
    (e) => e.investigationStatus === 'investigated'
  ).length;

  const scoreGrade =
    simulation.score >= 85
      ? { label: 'EXCELLENT', tone: 'emerald' as const }
      : simulation.score >= 65
        ? { label: 'GOOD', tone: 'blue' as const }
        : simulation.score >= 45
          ? { label: 'NEEDS IMPROVEMENT', tone: 'amber' as const }
          : { label: 'CRITICAL GAPS', tone: 'red' as const };

  const buildMarkdownReport = () => {
    const actions =
      simulation.completedActions.length > 0
        ? simulation.completedActions
            .map(
              (a) =>
                `- [${a.outcome.toUpperCase()}] (${a.performedAt}) ${a.label}: ${a.consequence} (${a.pointsDelta >= 0 ? `+${a.pointsDelta}` : a.pointsDelta} pts)`
            )
            .join('\n')
        : '- No actions performed yet.';

    const scoreLog = simulation.scoreHistory
      .map(
        (s) =>
          `- (${s.timestamp}) ${s.points >= 0 ? `+${s.points}` : s.points} pts — ${s.reason}`
      )
      .join('\n');

    const improvements = RECOMMENDED_IMPROVEMENTS.map(
      (r) => `- [${r.priority}] ${r.title}: ${r.detail}`
    ).join('\n');

    return [
      `# BREACHLAB AI Incident Report: ${NOVATECH_SCENARIO_INFO.id}`,
      `**Scenario:** ${NOVATECH_SCENARIO_INFO.scenarioTitle}`,
      `**Organization:** ${NOVATECH_SCENARIO_INFO.company} | **Employee:** ${NOVATECH_SCENARIO_INFO.employeeName}`,
      `**Severity:** ${simulation.severity.toUpperCase()} | **Status:** ${simulation.status} | **Stage:** ${simulation.stage}/3`,
      `**Response Score:** ${simulation.score}/100 (${scoreGrade.label})`,
      '',
      '## Incident Summary',
      NOVATECH_SCENARIO_INFO.incidentSummary,
      '',
      '## Score Breakdown',
      scoreLog,
      '',
      '## Actions Taken',
      actions,
      '',
      '## Lessons Learned',
      LESSONS_LEARNED.map((l) => `- ${l}`).join('\n'),
      '',
      '## Recommended Security Improvements',
      improvements,
    ].join('\n');
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(buildMarkdownReport());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadJson = () => {
    const payload = {
      scenario: NOVATECH_SCENARIO_INFO,
      simulation,
      lessonsLearned: LESSONS_LEARNED,
      recommendedImprovements: RECOMMENDED_IMPROVEMENTS,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${NOVATECH_SCENARIO_INFO.id.toLowerCase()}-simulation-report.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800/90 bg-[#0c1426] p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-blue-400">
              {NOVATECH_SCENARIO_INFO.id}
            </span>
            <SeverityBadge severity={simulation.severity} />
            <StatusBadge status={simulation.status} />
            <Badge tone="blue" className="font-mono">
              STAGE {simulation.stage}/3
            </Badge>
          </div>
          <h1 className="mt-2 text-xl font-bold text-slate-50">
            Post-Incident Report — {NOVATECH_SCENARIO_INFO.company}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {NOVATECH_SCENARIO_INFO.scenarioTitle} • Employee: {NOVATECH_SCENARIO_INFO.employeeName}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={
              copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )
            }
            onClick={handleCopyMarkdown}
          >
            {copied ? 'Copied Summary' : 'Copy Markdown'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Download className="h-3.5 w-3.5" />}
            onClick={handleDownloadJson}
          >
            Export JSON
          </Button>
          <Button
            variant="danger"
            size="sm"
            icon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={onResetSimulation}
          >
            Reset Simulation
          </Button>
        </div>
      </div>

      {/* Incident Summary + Response Score Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Incident Summary & Business Impact"
            subtitle={`${NOVATECH_SCENARIO_INFO.company} (${NOVATECH_SCENARIO_INFO.employees})`}
            icon={<FileText className="h-4 w-4" />}
          />

          <div className="space-y-4 p-5 text-sm leading-relaxed text-slate-300">
            <p>{NOVATECH_SCENARIO_INFO.incidentSummary}</p>

            <div className="grid gap-3 rounded-xl border border-slate-800 bg-[#080f1e] p-4 text-xs sm:grid-cols-3">
              <div>
                <p className="font-mono uppercase text-slate-500">Evidence Triaged</p>
                <p className="mt-1 font-mono font-medium text-blue-300">
                  {investigatedCount} / {discovered.length} discovered
                </p>
              </div>
              <div>
                <p className="font-mono uppercase text-slate-500">Business Disruption</p>
                <p className="mt-1 font-medium text-slate-200">
                  {simulation.businessImpact.disruptionLevel} (
                  {simulation.businessImpact.disruptionPercent}%)
                </p>
              </div>
              <div>
                <p className="font-mono uppercase text-slate-500">Data Exposure Risk</p>
                <p className="mt-1 font-medium text-slate-200">
                  {simulation.businessImpact.dataExposureRisk}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
                Simulated Operational Impact Notes
              </p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {simulation.businessImpact.notes.map((note) => (
                  <li
                    key={note}
                    className="rounded-lg border border-slate-800/80 bg-[#080f1e] px-3 py-2"
                  >
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Response Score Breakdown"
            subtitle="Transparent awards and deductions"
            icon={<Award className="h-4 w-4" />}
          />

          <div className="space-y-4 p-5">
            <div className="flex items-baseline justify-between rounded-xl border border-blue-500/25 bg-blue-500/10 p-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-blue-300">
                  Response Score
                </p>
                <p className="mt-1 font-mono text-3xl font-bold text-slate-50">
                  {simulation.score}
                  <span className="text-base font-normal text-slate-400"> / 100</span>
                </p>
              </div>
              <Badge tone={scoreGrade.tone}>{scoreGrade.label}</Badge>
            </div>

            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {simulation.scoreHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-lg border border-slate-800 bg-[#080f1e] p-3 text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="text-slate-200">{item.reason}</p>
                    <p className="font-mono text-[11px] text-slate-500">{item.timestamp}</p>
                  </div>
                  <span
                    className={`shrink-0 font-mono font-semibold ${
                      item.category === 'award' ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {item.points >= 0 ? `+${item.points}` : item.points}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Actions Taken + Lessons Learned */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Actions Taken"
            subtitle="Deterministic actions executed during this simulation"
            icon={<CheckCircle2 className="h-4 w-4" />}
          />
          <div className="divide-y divide-slate-800/80">
            {simulation.completedActions.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No containment or response actions have been executed yet. Visit the Investigation
                page to respond to this incident.
              </div>
            ) : (
              simulation.completedActions.map((entry) => (
                <div key={entry.actionId} className="space-y-1.5 px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs text-blue-400">{entry.performedAt}</span>
                    <Badge
                      tone={
                        entry.outcome === 'effective'
                          ? 'emerald'
                          : entry.outcome === 'premature'
                            ? 'red'
                            : 'amber'
                      }
                    >
                      {entry.outcome.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-sm font-semibold text-slate-100">{entry.label}</p>
                  <p className="text-xs text-slate-300">{entry.consequence}</p>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Lessons Learned"
            subtitle="Root-cause findings for NovaTech Solutions"
            icon={<Lightbulb className="h-4 w-4" />}
          />
          <div className="space-y-3 p-5">
            {LESSONS_LEARNED.map((lesson, idx) => (
              <div
                key={lesson}
                className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#080f1e] p-4 text-sm text-slate-300"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/15 font-mono text-[11px] font-semibold text-amber-300">
                  {idx + 1}
                </span>
                <span>{lesson}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recommended Security Improvements */}
      <Card>
        <CardHeader
          title="Recommended Security Improvements"
          subtitle="Prioritized hardening controls for NovaTech Solutions"
          icon={<ShieldCheck className="h-4 w-4" />}
        />
        <div className="grid gap-4 p-5 md:grid-cols-3">
          {RECOMMENDED_IMPROVEMENTS.map((rec) => (
            <div
              key={rec.title}
              className="space-y-2.5 rounded-xl border border-slate-800 bg-[#080f1e] p-4"
            >
              <Badge tone={PRIORITY_TONE[rec.priority]} className="font-mono">
                {rec.priority} PRIORITY
              </Badge>
              <h3 className="text-sm font-semibold text-slate-100">{rec.title}</h3>
              <p className="text-xs leading-relaxed text-slate-400">{rec.detail}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Read-Only Gemini AI Incident Analysis */}
      <AiAnalysisPanel simulation={simulation} />
    </div>
  );
}
