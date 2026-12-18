import {
  Activity,
  ArrowRight,
  BarChart3,
  Flame,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { DASHBOARD_SUMMARY, MOCK_INCIDENTS, SECURITY_ACTIVITY_SERIES } from '../data/mockIncidents';
import { NOVATECH_SCENARIO_INFO } from '../data/novatechSimulation';
import { getDiscoveredEvents } from '../engine/simulationEngine';
import type { NavPageId } from '../types/incident';
import type { SimulationState } from '../types/simulation';
import { SecurityActivityChart } from '../components/charts/SecurityActivityChart';
import { Badge, SeverityBadge, StatusBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';

interface DashboardPageProps {
  simulation: SimulationState;
  onStartNewSimulation: () => void;
  onNavigate: (page: NavPageId) => void;
  onResetSimulation: () => void;
}

export function DashboardPage({
  simulation,
  onStartNewSimulation,
  onNavigate,
  onResetSimulation,
}: DashboardPageProps) {
  const discoveredEvents = getDiscoveredEvents(simulation);
  const investigatedCount = discoveredEvents.filter(
    (ev) => ev.investigationStatus === 'investigated'
  ).length;
  const activeCount = simulation.status === 'resolved' ? 1 : 2;
  const threatLevelLabel = simulation.severity.toUpperCase();

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0c1426] p-6 shadow-md shadow-black/25 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 font-mono text-xs text-blue-300">
              <span>BREACHLAB AI • SECURITY OPERATIONS COMMAND</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              Welcome to BREACHLAB AI
            </h1>

            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              Respond to realistic cyber incidents inside a deterministic SOC simulator.
              Investigate live evidence, execute containment playbooks, track threat progression,
              and evaluate your incident response score.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Button
              variant="primary"
              size="lg"
              icon={<Play className="h-4 w-4 fill-current" />}
              onClick={onStartNewSimulation}
            >
              Start New Simulation
            </Button>
            <Button
              variant="secondary"
              size="lg"
              icon={<ArrowRight className="h-4 w-4" />}
              onClick={() => onNavigate('investigation')}
            >
              Resume Investigation
            </Button>
          </div>
        </div>
      </section>

      {/* Primary SOC KPIs */}
      <section
        aria-label="SOC Key Metrics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total Incidents"
          value={DASHBOARD_SUMMARY.totalIncidents}
          delta={`Active Case: ${NOVATECH_SCENARIO_INFO.id}`}
          helper="All SOC simulations"
          icon={<Target className="h-5 w-5" />}
          accent="blue"
        />
        <StatCard
          label="Active Incidents"
          value={activeCount}
          delta={`Stage ${simulation.stage} of 3`}
          helper={`${discoveredEvents.length} evidence discovered`}
          icon={<ShieldAlert className="h-5 w-5" />}
          accent="red"
        />
        <StatCard
          label="Threat Level"
          value={threatLevelLabel}
          delta={`Exposure Risk: ${simulation.businessImpact.dataExposureRisk}`}
          helper={`Disruption ${simulation.businessImpact.disruptionPercent}%`}
          icon={<Flame className="h-5 w-5" />}
          accent={simulation.severity === 'critical' ? 'red' : 'amber'}
        />
        <StatCard
          label="Response Score"
          value={`${simulation.score} / 100`}
          delta={`Success Rate ${DASHBOARD_SUMMARY.responseSuccessRate}`}
          helper={`${simulation.completedActions.length} actions taken`}
          icon={<ShieldCheck className="h-5 w-5" />}
          accent="emerald"
        />
      </section>

      {/* Security Activity Chart + Recent Incident Activity */}
      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHeader
            title="Security Activity (24h Telemetry)"
            subtitle="Correlation of SIEM alerts, blocked threats, and anomalous logins"
            icon={<BarChart3 className="h-4 w-4" />}
            action={
              <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium">
                <span className="inline-flex items-center gap-1.5 text-blue-300">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  Alerts
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Blocked
                </span>
                <span className="inline-flex items-center gap-1.5 text-amber-300">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Anomalous Logins
                </span>
              </div>
            }
          />
          <div className="p-5">
            <SecurityActivityChart data={SECURITY_ACTIVITY_SERIES} />
          </div>
        </Card>

        <Card className="xl:col-span-5">
          <CardHeader
            title="Recent Incident Activity"
            subtitle="Live NovaTech simulation & historical SOC benchmarks"
            icon={<Activity className="h-4 w-4" />}
            action={
              <Button
                variant="ghost"
                size="sm"
                icon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={onResetSimulation}
              >
                Reset
              </Button>
            }
          />

          <div className="divide-y divide-slate-800/80">
            {/* Live Interactive NovaTech Case */}
            <div className="space-y-3 bg-blue-500/[0.06] px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-blue-400">
                    {NOVATECH_SCENARIO_INFO.id}
                  </span>
                  <SeverityBadge severity={simulation.severity} />
                  <StatusBadge status={simulation.status} />
                </div>
                <Badge tone="blue">LIVE SIM • STAGE {simulation.stage}/3</Badge>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-100">
                  {NOVATECH_SCENARIO_INFO.scenarioTitle}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {NOVATECH_SCENARIO_INFO.company} • {NOVATECH_SCENARIO_INFO.employeeName} •{' '}
                  {investigatedCount}/{discoveredEvents.length} evidence investigated
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onNavigate('investigation')}
                >
                  Investigate
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onNavigate('attack-storyboard')}
                >
                  Attack Chain
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate('incident-report')}
                >
                  Report
                </Button>
              </div>
            </div>

            {/* Historical Reference Incidents */}
            {MOCK_INCIDENTS.slice(0, 2).map((incident) => (
              <div
                key={incident.id}
                className="space-y-2 px-5 py-3.5 transition-colors duration-150 hover:bg-[#101b33]/60"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-400">
                      {incident.id}
                    </span>
                    <SeverityBadge severity={incident.severity} />
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">
                    {incident.detectedAt}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-200">{incident.codeName}</p>
                <p className="text-xs text-slate-400">
                  {incident.organization.name} • {incident.category}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
