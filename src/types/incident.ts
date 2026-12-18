export type NavPageId =
  | 'dashboard'
  | 'start-simulation'
  | 'investigation'
  | 'attack-storyboard'
  | 'incident-report';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type IncidentStatus = 'active' | 'investigating' | 'contained' | 'resolved';

export type Difficulty = 'Analyst' | 'Senior Responder' | 'Red Team Surge';

export type EvidenceCategory =
  | 'suspicious-email'
  | 'login-activity'
  | 'file-access'
  | 'security-alerts';

export interface EvidenceItem {
  id: string;
  category: EvidenceCategory;
  title: string;
  subtitle: string;
  timestamp: string;
  severity: Severity;
  source: string;
  hostOrUser: string;
  mitreId: string;
  summary: string;
  indicators: { label: string; value: string }[];
  rawArtifact: string;
  reviewed: boolean;
  flagged: boolean;
}

export interface OrganizationProfile {
  name: string;
  industry: string;
  employees: string;
  region: string;
  environment: string;
  criticalAssets: string[];
}

export interface StoryboardStage {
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
  status: 'compromised' | 'observed' | 'blocked' | 'contained';
}

export interface AffectedAsset {
  hostname: string;
  ip: string;
  role: string;
  os: string;
  isolated: boolean;
  riskScore: number;
}

export interface IncidentReportData {
  responseScore: number;
  scoreBreakdown: { metric: string; score: number }[];
  actionsTaken: {
    time: string;
    action: string;
    owner: string;
    status: 'completed' | 'in-progress';
  }[];
  lessonsLearned: string[];
  recommendedImprovements: {
    priority: 'P1' | 'P2' | 'P3';
    title: string;
    detail: string;
  }[];
}

export interface IncidentScenario {
  id: string;
  codeName: string;
  title: string;
  category: string;
  difficulty: Difficulty;
  severity: Severity;
  status: IncidentStatus;
  detectedAt: string;
  mttcMinutes: number;
  mitreTactics: string[];
  organization: OrganizationProfile;
  summary: string;
  impactScope: string;
  initialVector: string;
  assets: AffectedAsset[];
  evidence: EvidenceItem[];
  storyboard: StoryboardStage[];
  report: IncidentReportData;
}

export interface SecurityActivityPoint {
  time: string;
  alerts: number;
  blocked: number;
  anomalousLogins: number;
}

export interface DashboardSummary {
  totalIncidents: number;
  activeIncidents: number;
  threatLevel: 'HIGH' | 'CRITICAL' | 'ELEVATED';
  responseSuccessRate: string;
  meanTimeToContain: string;
  avgResponseScore: number;
}
