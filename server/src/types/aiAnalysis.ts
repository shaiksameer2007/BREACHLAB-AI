export interface EvidenceInput {
  eventId: string;
  timestamp: string;
  severity: string;
  evidenceType: string;
  title: string;
  description: string;
  investigationStatus: string;
}

export interface CompletedActionInput {
  actionId: string;
  label: string;
  outcome: string;
  consequence: string;
  performedAt: string;
}

export interface IncidentAnalysisRequest {
  organizationName: string;
  incidentName: string;
  incidentStage: 1 | 2 | 3;
  incidentSeverity: string;
  incidentStatus: string;
  evidenceDiscovered: EvidenceInput[];
  investigationFindings: string[];
  completedResponseActions: CompletedActionInput[];
  responseScore: number;
}

export interface IncidentAnalysisReport {
  incidentSummary: string;
  likelyAttackExplanation: string;
  evidenceAnalysis: string;
  impactAssessment: string;
  responseEffectiveness: string;
  remainingRisks: string[];
  recommendedNextSteps: string[];
  professionalIncidentDebrief: string;
  model: string;
  generatedAt: string;
}
