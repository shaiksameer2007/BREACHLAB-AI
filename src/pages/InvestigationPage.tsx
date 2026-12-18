import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  FastForward,
  FileSearch,
  FolderLock,
  GitBranch,
  Info,
  KeyRound,
  Laptop,
  Mail,
  RotateCcw,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import { NOVATECH_SCENARIO_INFO, SIMULATION_STAGES } from '../data/novatechSimulation';
import {
  getAvailableResponseActions,
  getDiscoveredEvents,
} from '../engine/simulationEngine';
import type { NavPageId } from '../types/incident';
import type {
  EvidenceType,
  ResponseActionId,
  SimulationEvent,
  SimulationState,
} from '../types/simulation';
import { Badge, SeverityBadge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';

interface InvestigationPageProps {
  simulation: SimulationState;
  onInvestigateEvent: (eventId: string) => void;
  onPerformAction: (actionId: ResponseActionId) => void;
  onAdvanceStage: () => void;
  onResetSimulation: () => void;
  onNavigate: (page: NavPageId) => void;
}

const EVIDENCE_ICON: Record<EvidenceType, typeof Mail> = {
  'Suspicious Email': Mail,
  'Login Activity': KeyRound,
  'Unrecognized Device': Laptop,
  'File Access': FolderLock,
  'Security Alert': ShieldAlert,
};

const FEEDBACK_STYLE: Record<
  SimulationState['lastFeedback']['type'],
  string
> = {
  info: 'border-blue-500/35 bg-blue-500/10 text-blue-200',
  success: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200',
  warning: 'border-amber-500/35 bg-amber-500/10 text-amber-200',
  error: 'border-red-500/35 bg-red-500/10 text-red-200',
};

export function InvestigationPage({
  simulation,
  onInvestigateEvent,
  onPerformAction,
  onAdvanceStage,
  onResetSimulation,
  onNavigate,
}: InvestigationPageProps) {
  const discoveredEvents = getDiscoveredEvents(simulation);
  const availableActions = getAvailableResponseActions();

  const [filterType, setFilterType] = useState<'all' | EvidenceType>('all');
  const [selectedEventId, setSelectedEventId] = useState<string>(
    discoveredEvents[0]?.eventId ?? ''
  );

  useEffect(() => {
    const stillVisible = discoveredEvents.some(
      (ev) => ev.eventId === selectedEventId
    );
    if (!stillVisible && discoveredEvents.length > 0) {
      setSelectedEventId(discoveredEvents[0].eventId);
    }
  }, [discoveredEvents, selectedEventId]);

  const filteredEvents =
    filterType === 'all'
      ? discoveredEvents
      : discoveredEvents.filter((ev) => ev.evidenceType === filterType);

  const selectedEvent: SimulationEvent | undefined =
    discoveredEvents.find((ev) => ev.eventId === selectedEventId) ??
    filteredEvents[0] ??
    discoveredEvents[0];

  const investigatedCount = discoveredEvents.filter(
    (ev) => ev.investigationStatus === 'investigated'
  ).length;

  const hiddenCount = simulation.events.length - discoveredEvents.length;
  const stageMeta = SIMULATION_STAGES[simulation.stage];

  return (
    <div className="space-y-6">
      {/* Top Status & Progression Strip */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0c1426] p-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-semibold text-blue-400">
                {NOVATECH_SCENARIO_INFO.id}
              </span>
              <SeverityBadge severity={simulation.severity} />
              <StatusBadge status={simulation.status} />
              <Badge tone="blue" className="font-mono">
                STAGE {simulation.stage} / 3
              </Badge>
            </div>
            <h1 className="text-xl font-bold text-slate-50">
              {NOVATECH_SCENARIO_INFO.scenarioTitle}
            </h1>
            <p className="text-xs text-slate-400">
              {NOVATECH_SCENARIO_INFO.company} • Employee:{' '}
              <span className="text-slate-200">{NOVATECH_SCENARIO_INFO.employeeName}</span> •{' '}
              {stageMeta.title}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {simulation.stage < 3 && (
              <Button
                variant="secondary"
                size="sm"
                icon={<FastForward className="h-3.5 w-3.5" />}
                onClick={onAdvanceStage}
              >
                Advance Threat Stage
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              icon={<GitBranch className="h-3.5 w-3.5" />}
              onClick={() => onNavigate('attack-storyboard')}
            >
              Storyboard
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onNavigate('incident-report')}
            >
              Incident Report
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

        {/* Progression + Score + Business Impact Bar */}
        <div className="mt-5 grid gap-4 border-t border-slate-800/80 pt-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-[#080f1e] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono uppercase text-slate-400">Incident Progression</span>
              <span className="font-mono font-semibold text-blue-300">
                Stage {simulation.stage}/3
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {([1, 2, 3] as const).map((s) => (
                <div
                  key={s}
                  className={`h-2 rounded-full ${
                    s <= simulation.stage ? 'bg-blue-500' : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-300">{stageMeta.subtitle}</p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#080f1e] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono uppercase text-slate-400">Response Score</span>
              <Award className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-1 font-mono text-xl font-bold text-slate-50">
              {simulation.score} <span className="text-xs font-normal text-slate-400">/ 100</span>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {investigatedCount}/{discoveredEvents.length} evidence investigated •{' '}
              {simulation.completedActions.length} actions done
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#080f1e] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono uppercase text-slate-400">Business Impact</span>
              <Badge
                tone={
                  simulation.businessImpact.dataExposureRisk === 'Critical'
                    ? 'red'
                    : simulation.businessImpact.dataExposureRisk === 'Elevated'
                      ? 'amber'
                      : 'emerald'
                }
              >
                Exposure: {simulation.businessImpact.dataExposureRisk}
              </Badge>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-100">
              {simulation.businessImpact.disruptionLevel} Disruption (
              {simulation.businessImpact.disruptionPercent}%)
            </p>
            <p className="mt-1 truncate text-xs text-slate-400">
              {simulation.businessImpact.notes[simulation.businessImpact.notes.length - 1] ??
                'Operations nominal'}
            </p>
          </div>
        </div>
      </div>

      {/* Deterministic Feedback Banner */}
      <div
        role="status"
        className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
          FEEDBACK_STYLE[simulation.lastFeedback.type]
        }`}
      >
        {simulation.lastFeedback.type === 'error' ||
        simulation.lastFeedback.type === 'warning' ? (
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        ) : (
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
        )}
        <div>
          <p className="font-semibold">{simulation.lastFeedback.title}</p>
          <p className="mt-0.5 text-xs opacity-90">{simulation.lastFeedback.message}</p>
        </div>
      </div>

      {/* Evidence Discovered + Evidence Details Panel */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left: Evidence Discovered */}
        <div className="space-y-4 xl:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Evidence Discovered ({discoveredEvents.length})
            </h2>
            {hiddenCount > 0 && (
              <span className="font-mono text-[11px] text-slate-400">
                +{hiddenCount} later-stage/audit event(s) hidden
              </span>
            )}
          </div>

          {/* Evidence Filter Buttons */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                filterType === 'all'
                  ? 'border-blue-500/60 bg-blue-500/15 text-blue-300'
                  : 'border-slate-800 bg-[#0c1426] text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({discoveredEvents.length})
            </button>
            {(Object.keys(EVIDENCE_ICON) as EvidenceType[]).map((type) => {
              const count = discoveredEvents.filter((e) => e.evidenceType === type).length;
              if (count === 0) return null;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFilterType(type)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    filterType === type
                      ? 'border-blue-500/60 bg-blue-500/15 text-blue-300'
                      : 'border-slate-800 bg-[#0c1426] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {type} ({count})
                </button>
              );
            })}
          </div>

          {/* Evidence Cards List */}
          <div className="space-y-3">
            {filteredEvents.map((ev) => {
              const Icon = EVIDENCE_ICON[ev.evidenceType];
              const isSelected = selectedEvent?.eventId === ev.eventId;
              const isInvestigated = ev.investigationStatus === 'investigated';

              return (
                <button
                  key={ev.eventId}
                  type="button"
                  onClick={() => setSelectedEventId(ev.eventId)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'border-blue-500/60 bg-blue-500/10'
                      : 'border-slate-800/90 bg-[#0c1426] hover:border-slate-700 hover:bg-[#101b33]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#080f1e] text-blue-400">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <span className="font-mono text-xs font-semibold text-blue-300">
                          {ev.eventId} • {ev.evidenceType}
                        </span>
                        <p className="font-mono text-[11px] text-slate-400">{ev.timestamp}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Badge tone={isInvestigated ? 'emerald' : 'amber'}>
                        {isInvestigated ? 'Investigated' : 'Uninvestigated'}
                      </Badge>
                      <SeverityBadge severity={ev.severity} />
                    </div>
                  </div>

                  <h3 className="mt-2.5 text-sm font-semibold text-slate-100">{ev.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{ev.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Evidence Details Panel */}
        <Card className="h-fit xl:col-span-6">
          <CardHeader
            title="Evidence Details Panel"
            subtitle={
              selectedEvent
                ? `${selectedEvent.eventId} • ${selectedEvent.source}`
                : 'Select an evidence card'
            }
            icon={<FileSearch className="h-4 w-4" />}
            action={selectedEvent && <SeverityBadge severity={selectedEvent.severity} />}
          />

          {selectedEvent && (
            <div className="space-y-5 p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue">{selectedEvent.evidenceType}</Badge>
                <Badge tone="slate" className="font-mono">
                  {selectedEvent.mitreId}
                </Badge>
                <Badge
                  tone={
                    selectedEvent.investigationStatus === 'investigated'
                      ? 'emerald'
                      : 'amber'
                  }
                >
                  Status: {selectedEvent.investigationStatus}
                </Badge>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-50">{selectedEvent.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {selectedEvent.description}
                </p>
              </div>

              <div className="grid gap-3 rounded-xl border border-slate-800 bg-[#080f1e] p-4 sm:grid-cols-2">
                {selectedEvent.indicators.map((ind) => (
                  <div key={ind.label}>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                      {ind.label}
                    </p>
                    <p className="mt-0.5 break-all font-mono text-xs text-slate-200">
                      {ind.value}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Raw Telemetry Artifact
                </p>
                <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#060b16] p-3.5 font-mono text-xs leading-relaxed text-blue-200">
                  {selectedEvent.rawArtifact}
                </pre>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-slate-800 pt-4">
                <span className="font-mono text-xs text-slate-400">
                  Host/User: {selectedEvent.hostOrUser}
                </span>
                <Button
                  variant={
                    selectedEvent.investigationStatus === 'investigated'
                      ? 'secondary'
                      : 'primary'
                  }
                  size="sm"
                  disabled={selectedEvent.investigationStatus === 'investigated'}
                  icon={<Check className="h-3.5 w-3.5" />}
                  onClick={() => onInvestigateEvent(selectedEvent.eventId)}
                >
                  {selectedEvent.investigationStatus === 'investigated'
                    ? 'Investigated'
                    : 'Investigate Evidence'}
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Response Actions + Completed Actions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Available Response Actions"
            subtitle="Execute deterministic containment, audit, and escalation actions"
            icon={<Shield className="h-4 w-4" />}
          />

          <div className="grid gap-3 p-5 sm:grid-cols-2">
            {availableActions.map((action) => {
              const completed = simulation.completedActions.find(
                (c) => c.actionId === action.id && c.outcome === 'effective'
              );
              return (
                <div
                  key={action.id}
                  className={`flex flex-col justify-between gap-3 rounded-xl border p-4 ${
                    completed
                      ? 'border-emerald-500/30 bg-emerald-500/[0.05]'
                      : 'border-slate-800 bg-[#080f1e]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-100">{action.label}</h3>
                      {completed && <Badge tone="emerald">Done</Badge>}
                    </div>
                    <p className="mt-1 text-xs text-slate-300">{action.shortDescription}</p>
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      Consequence: {action.impactSummary}
                    </p>
                  </div>

                  <Button
                    variant={completed ? 'secondary' : 'primary'}
                    size="sm"
                    disabled={Boolean(completed)}
                    icon={
                      completed ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowRight className="h-3.5 w-3.5" />
                      )
                    }
                    onClick={() => onPerformAction(action.id)}
                  >
                    {completed ? 'Action Completed' : 'Execute Action'}
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title="Completed Actions & Consequences"
            subtitle={`${simulation.completedActions.length} executed response action(s)`}
            icon={<CheckCircle2 className="h-4 w-4" />}
          />

          <div className="divide-y divide-slate-800/80">
            {simulation.completedActions.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No response actions executed yet. Investigate initial email evidence or choose an
                action on the left.
              </div>
            ) : (
              simulation.completedActions.map((record) => (
                <div key={record.actionId} className="space-y-1.5 px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">{record.label}</span>
                    <div className="flex items-center gap-1.5">
                      <Badge
                        tone={
                          record.outcome === 'effective'
                            ? 'emerald'
                            : record.outcome === 'premature'
                              ? 'red'
                              : 'amber'
                        }
                      >
                        {record.outcome.toUpperCase()}
                      </Badge>
                      <span
                        className={`font-mono text-xs font-semibold ${
                          record.pointsDelta >= 0 ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {record.pointsDelta >= 0 ? `+${record.pointsDelta}` : record.pointsDelta}{' '}
                        pts
                      </span>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-300">{record.consequence}</p>
                  <p className="font-mono text-[11px] text-slate-500">{record.performedAt}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
