import { useEffect, useMemo, useState } from 'react';
import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArrowRight, FileText, GitBranch, RotateCcw, Search } from 'lucide-react';
import {
  AttackStageNode,
  type AttackStageFlowNode,
  type StoryNodeStatus,
  type StoryStageViewModel,
} from '../components/storyboard/AttackStageNode';
import { Badge, SeverityBadge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { NOVATECH_SCENARIO_INFO } from '../data/novatechSimulation';
import type { NavPageId } from '../types/incident';
import type { SimulationState } from '../types/simulation';

interface AttackStoryboardPageProps {
  simulation: SimulationState;
  onResetSimulation: () => void;
  onNavigate: (page: NavPageId) => void;
}

const NODE_TYPES = {
  attackStage: AttackStageNode,
};

const STAGE_BADGE_TONE: Record<
  StoryNodeStatus,
  'red' | 'amber' | 'blue' | 'emerald' | 'slate'
> = {
  compromised: 'red',
  observed: 'amber',
  blocked: 'blue',
  contained: 'emerald',
  pending: 'slate',
};

function buildStoryboardStages(sim: SimulationState): StoryStageViewModel[] {
  const stage1Status: StoryNodeStatus = sim.domainBlocked
    ? 'blocked'
    : sim.stage >= 2
      ? 'compromised'
      : 'observed';

  const stage2Status: StoryNodeStatus =
    sim.stage < 2
      ? 'pending'
      : sim.accountDisabled && sim.sessionsRevoked
        ? 'contained'
        : 'compromised';

  const stage3Status: StoryNodeStatus =
    sim.stage < 3
      ? 'pending'
      : sim.accountDisabled && sim.sessionsRevoked && sim.filesReviewed
        ? 'contained'
        : sim.accountDisabled && sim.sessionsRevoked && !sim.delayPenaltyApplied
          ? 'blocked'
          : 'compromised';

  const containmentStatus: StoryNodeStatus =
    sim.status === 'resolved'
      ? 'contained'
      : sim.status === 'contained'
        ? 'blocked'
        : 'pending';

  return [
    {
      id: 'nt-stage-1',
      step: 1,
      phase: 'Stage 1: Initial Activity',
      mitreTactic: 'TA0001',
      mitreId: 'T1566.002',
      timestamp: '09:14:08 UTC',
      title: 'Suspicious Invoice Email',
      targetNode: NOVATECH_SCENARIO_INFO.employeeEmail,
      description:
        'Spoofed vendor invoice from novatech-payables.example delivered a credential-harvesting link to Alex Morgan.',
      artifact: sim.domainBlocked
        ? 'Domain novatech-payables.example blocked'
        : 'EVT-NT-101 (DMARC fail)',
      status: stage1Status,
    },
    {
      id: 'nt-stage-2',
      step: 2,
      phase: 'Stage 2: Compromise',
      mitreTactic: 'TA0006',
      mitreId: 'T1078.004',
      timestamp: '09:18:45 UTC',
      title: 'Unauthorized Login & Device',
      targetNode: NOVATECH_SCENARIO_INFO.rogueDevice,
      description:
        sim.stage < 2
          ? 'Pending threat progression or email triage to uncover downstream OAuth session activity.'
          : 'External sign-in from 185.220.101.74 and unmanaged Linux device fp-9a41e8 authenticated on Alex Morgan’s account.',
      artifact:
        sim.accountDisabled && sim.sessionsRevoked
          ? 'Account disabled & sess-9921-ext revoked'
          : 'EVT-NT-102 & EVT-NT-103',
      status: stage2Status,
    },
    {
      id: 'nt-stage-3',
      step: 3,
      phase: 'Stage 3: Data Exposure',
      mitreTactic: 'TA0010',
      mitreId: 'T1567',
      timestamp: '09:24:05 UTC',
      title: 'Sensitive File Access & DLP',
      targetNode: 'SharePoint /Finance & /HR',
      description:
        sim.stage < 3
          ? 'Pending Stage 3 escalation or SharePoint file review audit.'
          : 'Sensitive Finance invoices and HR payroll spreadsheets were accessed, triggering DLP alert DLP-EXFIL-009.',
      artifact: sim.filesReviewed
        ? 'File audit EVT-NT-106 completed'
        : 'EVT-NT-104 & EVT-NT-105',
      status: stage3Status,
    },
    {
      id: 'nt-stage-4',
      step: 4,
      phase: 'SOC Containment',
      mitreTactic: 'RESPONSE',
      mitreId: 'IR-CLOSURE',
      timestamp: 'Live State',
      title: 'Account & Endpoint Recovery',
      targetNode: NOVATECH_SCENARIO_INFO.company,
      description:
        sim.status === 'resolved'
          ? 'All core containment, file audit, and team notification steps completed.'
          : 'Complete account lockout, session revocation, file review, and security team notification to resolve.',
      artifact: `Score ${sim.score}/100 • ${sim.completedActions.length} actions`,
      status: containmentStatus,
    },
  ];
}

export function AttackStoryboardPage({
  simulation,
  onResetSimulation,
  onNavigate,
}: AttackStoryboardPageProps) {
  const stages = useMemo(() => buildStoryboardStages(simulation), [simulation]);
  const [selectedStageId, setSelectedStageId] = useState<string>(stages[0].id);

  useEffect(() => {
    const exists = stages.some((s) => s.id === selectedStageId);
    if (!exists) setSelectedStageId(stages[0].id);
  }, [stages, selectedStageId]);

  const nodes: AttackStageFlowNode[] = useMemo(
    () =>
      stages.map((stage, index) => ({
        id: stage.id,
        type: 'attackStage',
        position: { x: index * 310, y: index % 2 === 0 ? 40 : 120 },
        data: {
          stage,
          selected: stage.id === selectedStageId,
        },
        draggable: false,
      })),
    [stages, selectedStageId]
  );

  const edges: Edge[] = useMemo(
    () =>
      stages.slice(0, -1).map((stage, index) => {
        const nextStage = stages[index + 1];
        const isContained =
          nextStage.status === 'blocked' || nextStage.status === 'contained';
        const isPending = nextStage.status === 'pending';
        const strokeColor = isPending
          ? '#475569'
          : isContained
            ? '#10b981'
            : '#3b82f6';
        return {
          id: `${stage.id}->${nextStage.id}`,
          source: stage.id,
          target: nextStage.id,
          type: 'smoothstep',
          animated: !isPending && !isContained,
          style: {
            stroke: strokeColor,
            strokeWidth: 2,
            strokeDasharray: isPending ? '6 4' : undefined,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: strokeColor,
          },
        };
      }),
    [stages]
  );

  const selectedStage = stages.find((s) => s.id === selectedStageId) ?? stages[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800/90 bg-[#0c1426] p-6 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs font-semibold text-blue-400">
              {NOVATECH_SCENARIO_INFO.id}
            </span>
            <SeverityBadge severity={simulation.severity} />
            <Badge tone="blue" className="font-mono">
              STAGE {simulation.stage}/3
            </Badge>
          </div>
          <h1 className="mt-2 text-xl font-bold text-slate-50">
            Attack Storyboard — {NOVATECH_SCENARIO_INFO.company}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Live connected attack chain updating automatically as you investigate and respond.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<Search className="h-3.5 w-3.5" />}
            onClick={() => onNavigate('investigation')}
          >
            Back to Investigation
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<FileText className="h-3.5 w-3.5" />}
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
            Reset
          </Button>
        </div>
      </div>

      {/* Interactive React Flow Attack Graph */}
      <Card>
        <CardHeader
          title="Live Connected Attack Chain"
          subtitle="Click any node to inspect stage status and response impact"
          icon={<GitBranch className="h-4 w-4" />}
          action={
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
              <Badge tone="red">Compromised</Badge>
              <Badge tone="amber">Observed</Badge>
              <Badge tone="blue">Blocked</Badge>
              <Badge tone="emerald">Contained</Badge>
              <Badge tone="slate">Pending</Badge>
            </div>
          }
        />

        <div className="h-[340px] w-full bg-[#060b16]">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={NODE_TYPES}
            onNodeClick={(_event, node) => setSelectedStageId(node.id)}
            fitView
            fitViewOptions={{ padding: 0.25 }}
            proOptions={{ hideAttribution: true }}
            nodesConnectable={false}
            elementsSelectable
          >
            <Background color="#1e293b" gap={24} size={1} />
            <Controls
              showInteractive={false}
              className="!border-slate-700 !bg-[#0c1426] [&>button]:!border-slate-700 [&>button]:!bg-[#0c1426] [&>button]:!text-slate-200 [&>button:hover]:!bg-[#16233f]"
            />
          </ReactFlow>
        </div>
      </Card>

      {/* Selected Stage Inspector */}
      {selectedStage && (
        <Card>
          <CardHeader
            title={`0${selectedStage.step}. ${selectedStage.title}`}
            subtitle={`${selectedStage.phase} • Target: ${selectedStage.targetNode}`}
            action={
              <Badge tone={STAGE_BADGE_TONE[selectedStage.status]} dot>
                {selectedStage.status.toUpperCase()}
              </Badge>
            }
          />
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="blue" className="font-mono">
                {selectedStage.mitreTactic} • {selectedStage.mitreId}
              </Badge>
              <span className="font-mono text-xs text-slate-400">
                {selectedStage.timestamp}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-slate-300">
              {selectedStage.description}
            </p>

            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#080f1e] px-3 py-2 font-mono text-xs text-blue-200">
              <ArrowRight className="h-3.5 w-3.5 text-blue-400" />
              <span>Evidence / Control: {selectedStage.artifact}</span>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-slate-800 pt-4">
              {stages.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedStageId(stage.id)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                    stage.id === selectedStage.id
                      ? 'border-blue-500/60 bg-blue-500/15 text-blue-300'
                      : 'border-slate-800 bg-[#080f1e] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  0{stage.step}. {stage.phase}
                </button>
              ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
