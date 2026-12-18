export interface BackendHealthStatus {
  status: string;
  service: string;
  geminiConfigured: boolean;
  model: string;
  timestamp: string;
}

export interface IncidentAnalysisRequestPayload {
  organizationName: string;
  incidentName: string;
  incidentStage: 1 | 2 | 3;
  incidentSeverity: string;
  incidentStatus: string;
  evidenceDiscovered: {
    eventId: string;
    timestamp: string;
    severity: string;
    evidenceType: string;
    title: string;
    description: string;
    investigationStatus: string;
  }[];
  investigationFindings: string[];
  completedResponseActions: {
    actionId: string;
    label: string;
    outcome: string;
    consequence: string;
    performedAt: string;
  }[];
  responseScore: number;
}

export interface AiIncidentAnalysisReport {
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

export interface AiIncidentAnalysisResponse {
  advisoryOnly: true;
  analysis: AiIncidentAnalysisReport;
}
