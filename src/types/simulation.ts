import type { IncidentStatus, Severity } from './incident';

export type SimulationStageNumber = 1 | 2 | 3;

export type EvidenceType =
  | 'Suspicious Email'
  | 'Login Activity'
  | 'Unrecognized Device'
  | 'File Access'
  | 'Security Alert';

export type InvestigationStatus = 'uninvestigated' | 'investigated';

export type ResponseActionId =
  | 'disable-account'
  | 'revoke-sessions'
  | 'isolate-device'
  | 'block-domain'
  | 'review-accessed-files'
  | 'notify-security-team';

export interface SimulationEvent {
  eventId: string;
  stage: SimulationStageNumber;
  timestamp: string;
  severity: Severity;
  title: string;
  description: string;
  evidenceType: EvidenceType;
  investigationStatus: InvestigationStatus;
  source: string;
  hostOrUser: string;
  mitreId: string;
  indicators: { label: string; value: string }[];
  rawArtifact: string;
  requiresFileReview?: boolean;
}

export interface ResponseActionDefinition {
  id: ResponseActionId;
  label: string;
  shortDescription: string;
  impactSummary: string;
}

export interface CompletedActionRecord {
  actionId: ResponseActionId;
  label: string;
  performedAt: string;
  outcome: 'effective' | 'premature' | 'partial';
  consequence: string;
  pointsDelta: number;
}

export interface ScoreEvent {
  id: string;
  timestamp: string;
  points: number;
  category: 'award' | 'deduction';
  reason: string;
}

export interface BusinessImpactState {
  disruptionLevel: 'Minimal' | 'Moderate' | 'High' | 'Severe';
  disruptionPercent: number;
  dataExposureRisk: 'None' | 'Low' | 'Elevated' | 'Critical';
  notes: string[];
}

export interface ActionFeedback {
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
}

export interface SimulationStageMeta {
  stage: SimulationStageNumber;
  title: string;
  subtitle: string;
  description: string;
}

export interface SimulationState {
  version: number;
  scenarioId: string;
  stage: SimulationStageNumber;
  severity: Severity;
  status: IncidentStatus;
  tick: number;
  accountDisabled: boolean;
  sessionsRevoked: boolean;
  deviceIsolated: boolean;
  domainBlocked: boolean;
  filesReviewed: boolean;
  teamNotified: boolean;
  earlyContainmentAwarded: boolean;
  delayPenaltyApplied: boolean;
  ignoredEvidencePenaltyApplied: boolean;
  events: SimulationEvent[];
  completedActions: CompletedActionRecord[];
  score: number;
  scoreHistory: ScoreEvent[];
  businessImpact: BusinessImpactState;
  lastFeedback: ActionFeedback;
}
