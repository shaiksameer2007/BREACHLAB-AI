import {
  Building2,
  FileWarning,
  Globe,
  Layers,
  Play,
  RotateCcw,
  Server,
  UserCheck,
  Users,
} from 'lucide-react';
import { NOVATECH_SCENARIO_INFO, SIMULATION_STAGES } from '../data/novatechSimulation';
import { getDiscoveredEvents } from '../engine/simulationEngine';
import type { SimulationState } from '../types/simulation';
import { Badge, SeverityBadge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';

interface StartSimulationPageProps {
  simulation: SimulationState;
  onStartInvestigation: () => void;
  onResetSimulation: () => void;
}

export function StartSimulationPage({
  simulation,
  onStartInvestigation,
  onResetSimulation,
}: StartSimulationPageProps) {
  const discovered = getDiscoveredEvents(simulation);
  const currentStageMeta = SIMULATION_STAGES[simulation.stage];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800/90 bg-[#0c1426] p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-50">Incident Simulation Briefing</h1>
          <p className="mt-1 text-sm text-slate-400">
            Deterministic single-scenario cyber incident simulation persisted locally in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Badge tone="blue" dot>
            DETERMINISTIC ENGINE
          </Badge>
          <Button
            variant="secondary"
            size="sm"
            icon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={onResetSimulation}
          >
            Reset Simulation
          </Button>
        </div>
      </div>

      {/* Live Progress Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#0c1426] p-4">
          <p className="font-mono text-[11px] uppercase text-slate-400">Current Stage</p>
          <p className="mt-1 font-mono text-lg font-semibold text-blue-300">
            Stage {simulation.stage} of 3
          </p>
          <p className="mt-0.5 text-xs text-slate-400">{currentStageMeta.subtitle}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0c1426] p-4">
          <p className="font-mono text-[11px] uppercase text-slate-400">Incident Severity</p>
          <div className="mt-1.5 flex items-center gap-2">
            <SeverityBadge severity={simulation.severity} />
            <StatusBadge status={simulation.status} />
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0c1426] p-4">
          <p className="font-mono text-[11px] uppercase text-slate-400">Evidence Discovered</p>
          <p className="mt-1 font-mono text-lg font-semibold text-slate-100">
            {discovered.length} Events
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            {simulation.completedActions.length} actions completed
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0c1426] p-4">
          <p className="font-mono text-[11px] uppercase text-slate-400">Response Score</p>
          <p className="mt-1 font-mono text-lg font-semibold text-emerald-300">
            {simulation.score} / 100
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            Exposure Risk: {simulation.businessImpact.dataExposureRisk}
          </p>
        </div>
      </div>

      {/* Main Scenario & Organization Details */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Scenario Briefing"
            subtitle={`${NOVATECH_SCENARIO_INFO.id} • ${NOVATECH_SCENARIO_INFO.codeName}`}
            icon={<FileWarning className="h-4 w-4" />}
            action={<SeverityBadge severity={simulation.severity} />}
          />

          <div className="space-y-6 p-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-blue-400">
                Scenario Title
              </p>
              <h2 className="mt-1.5 text-xl font-bold text-slate-50">
                {NOVATECH_SCENARIO_INFO.scenarioTitle}
              </h2>
            </div>

            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
                Incident Description
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {NOVATECH_SCENARIO_INFO.incidentSummary}
              </p>
            </div>

            <div className="grid gap-4 rounded-xl border border-slate-800 bg-[#080f1e] p-4 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Target Employee
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-200">
                  <UserCheck className="h-3.5 w-3.5 text-blue-400" />
                  {NOVATECH_SCENARIO_INFO.employeeName} ({NOVATECH_SCENARIO_INFO.employeeRole})
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                  {NOVATECH_SCENARIO_INFO.employeeEmail}
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Suspicious Domain & Endpoint
                </p>
                <p className="mt-1 font-mono text-xs font-medium text-amber-300">
                  {NOVATECH_SCENARIO_INFO.suspiciousDomain}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                  Endpoint: {NOVATECH_SCENARIO_INFO.affectedDevice}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
                3-Stage Threat Progression Model
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {([1, 2, 3] as const).map((stageNum) => {
                  const meta = SIMULATION_STAGES[stageNum];
                  const active = simulation.stage === stageNum;
                  const passed = simulation.stage > stageNum;
                  return (
                    <div
                      key={stageNum}
                      className={`rounded-xl border p-3.5 text-xs ${
                        active
                          ? 'border-blue-500/60 bg-blue-500/10'
                          : passed
                            ? 'border-emerald-500/30 bg-emerald-500/5'
                            : 'border-slate-800 bg-[#080f1e]'
                      }`}
                    >
                      <p className="font-mono font-semibold text-blue-300">STAGE {stageNum}</p>
                      <p className="mt-1 font-semibold text-slate-100">{meta.subtitle}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {active ? 'Current Stage' : passed ? 'Occurred' : 'Pending'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>

        <Card className="h-fit">
          <CardHeader
            title="Organization Details"
            subtitle="Simulated small-business profile"
            icon={<Building2 className="h-4 w-4" />}
          />

          <div className="space-y-5 p-5">
            <div>
              <p className="text-base font-bold text-slate-100">
                {NOVATECH_SCENARIO_INFO.company}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                {NOVATECH_SCENARIO_INFO.industry}
              </p>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-800 bg-[#080f1e] p-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <Users className="h-3.5 w-3.5 text-blue-400" />
                  Organization Size
                </span>
                <span className="font-medium text-slate-200">
                  {NOVATECH_SCENARIO_INFO.employees}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <Globe className="h-3.5 w-3.5 text-blue-400" />
                  Location
                </span>
                <span className="font-medium text-slate-200">
                  {NOVATECH_SCENARIO_INFO.region}
                </span>
              </div>
              <div className="flex items-start justify-between gap-2 border-t border-slate-800 pt-2.5">
                <span className="inline-flex shrink-0 items-center gap-1.5 text-slate-400">
                  <Layers className="h-3.5 w-3.5 text-blue-400" />
                  IT Stack
                </span>
                <span className="text-right font-medium text-slate-200">
                  {NOVATECH_SCENARIO_INFO.environment}
                </span>
              </div>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <Server className="h-3.5 w-3.5 text-blue-400" />
                Protected Business Assets
              </p>
              <div className="flex flex-wrap gap-1.5">
                {NOVATECH_SCENARIO_INFO.criticalAssets.map((asset) => (
                  <span
                    key={asset}
                    className="rounded border border-slate-800 bg-[#080f1e] px-2 py-1 font-mono text-[11px] text-slate-300"
                  >
                    {asset}
                  </span>
                ))}
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full"
              icon={<Play className="h-4 w-4 fill-current" />}
              onClick={onStartInvestigation}
            >
              Start Investigation
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
