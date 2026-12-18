import { NOVATECH_SCENARIO_INFO } from '../data/novatechSimulation';
import { getDiscoveredEvents } from '../engine/simulationEngine';
import type {
  AiIncidentAnalysisResponse,
  BackendHealthStatus,
  IncidentAnalysisRequestPayload,
} from '../types/aiAnalysis';
import type { SimulationState } from '../types/simulation';

export function buildIncidentAnalysisPayload(
  simulation: SimulationState
): IncidentAnalysisRequestPayload {
  const discovered = getDiscoveredEvents(simulation);

  const investigationFindings = discovered
    .filter((ev) => ev.investigationStatus === 'investigated')
    .map(
      (ev) =>
        `${ev.eventId} (${ev.evidenceType}, ${ev.mitreId}): ${ev.title} — ${ev.description}`
    );

  return {
    organizationName: NOVATECH_SCENARIO_INFO.company,
    incidentName: `${NOVATECH_SCENARIO_INFO.id}: ${NOVATECH_SCENARIO_INFO.scenarioTitle}`,
    incidentStage: simulation.stage,
    incidentSeverity: simulation.severity,
    incidentStatus: simulation.status,
    evidenceDiscovered: discovered.map((ev) => ({
      eventId: ev.eventId,
      timestamp: ev.timestamp,
      severity: ev.severity,
      evidenceType: ev.evidenceType,
      title: ev.title,
      description: ev.description,
      investigationStatus: ev.investigationStatus,
    })),
    investigationFindings,
    completedResponseActions: simulation.completedActions.map((act) => ({
      actionId: act.actionId,
      label: act.label,
      outcome: act.outcome,
      consequence: act.consequence,
      performedAt: act.performedAt,
    })),
    responseScore: simulation.score,
  };
}

export async function fetchBackendHealth(): Promise<BackendHealthStatus> {
  const res = await fetch('/api/health');
  const data = (await res.json()) as BackendHealthStatus | { error?: string };
  if (!res.ok) {
    throw new Error(
      'error' in data && data.error ? data.error : 'Backend health check failed.'
    );
  }
  return data as BackendHealthStatus;
}

export async function requestAiIncidentAnalysis(
  simulation: SimulationState
): Promise<AiIncidentAnalysisResponse> {
  const payload = buildIncidentAnalysisPayload(simulation);

  const res = await fetch('/api/ai/incident-analysis', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json()) as Partial<AiIncidentAnalysisResponse> & {
    error?: string;
    details?: string[];
  };

  if (!res.ok || !data.analysis) {
    const detailText =
      Array.isArray(data.details) && data.details.length > 0
        ? ` (${data.details.join(' ')})`
        : '';
    throw new Error(
      `${data.error ?? 'Failed to generate AI incident analysis.'}${detailText}`
    );
  }

  return data as AiIncidentAnalysisResponse;
}
