import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';

export type StoryNodeStatus =
  | 'compromised'
  | 'observed'
  | 'blocked'
  | 'contained'
  | 'pending';

export interface StoryStageViewModel {
  id: string;
  step: number;
  phase: string;
  mitreTactic: string;
  mitreId: string;
  timestamp: string;
  title: string;
  targetNode: string;
  description: string;
  artifact: string;
  status: StoryNodeStatus;
}

export interface AttackStageNodeData extends Record<string, unknown> {
  stage: StoryStageViewModel;
  selected: boolean;
}

export type AttackStageFlowNode = Node<AttackStageNodeData, 'attackStage'>;

const STATUS_BADGE: Record<
  StoryNodeStatus,
  { label: string; classes: string; border: string }
> = {
  compromised: {
    label: 'COMPROMISED',
    classes: 'border-red-500/40 bg-red-500/15 text-red-300',
    border: 'border-red-500/45',
  },
  observed: {
    label: 'OBSERVED',
    classes: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    border: 'border-amber-500/40',
  },
  blocked: {
    label: 'BLOCKED',
    classes: 'border-blue-500/40 bg-blue-500/15 text-blue-300',
    border: 'border-blue-500/45',
  },
  contained: {
    label: 'CONTAINED',
    classes: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    border: 'border-emerald-500/45',
  },
  pending: {
    label: 'PENDING',
    classes: 'border-slate-700 bg-slate-800/80 text-slate-400',
    border: 'border-slate-800',
  },
};

export function AttackStageNode({ data }: NodeProps<AttackStageFlowNode>) {
  const { stage, selected } = data;
  const style = STATUS_BADGE[stage.status];

  return (
    <div
      className={`w-64 rounded-xl border bg-[#0c1426] p-3.5 text-left shadow-lg transition-colors ${
        selected ? 'border-blue-400 ring-2 ring-blue-500/30' : style.border
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-[#060b16] !bg-blue-400"
      />

      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold text-blue-300">
          0{stage.step} • {stage.phase}
        </span>
        <span
          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${style.classes}`}
        >
          {style.label}
        </span>
      </div>

      <p className="mt-2 text-sm font-semibold text-slate-100">{stage.title}</p>

      <div className="mt-2 flex items-center justify-between gap-2 border-t border-slate-800/90 pt-2 font-mono text-[11px] text-slate-400">
        <span className="truncate">{stage.targetNode}</span>
        <span className="shrink-0 text-blue-300">{stage.mitreId}</span>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-[#060b16] !bg-blue-400"
      />
    </div>
  );
}
