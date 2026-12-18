import type {
  CompletedActionInput,
  EvidenceInput,
  IncidentAnalysisRequest,
} from '../types/aiAnalysis.js';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asNonEmptyString(
  value: unknown,
  field: string,
  errors: string[],
  maxLength = 500
): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    errors.push(`${field} must be a non-empty string.`);
    return '';
  }
  return value.trim().slice(0, maxLength);
}

function asOptionalString(value: unknown, fallback: string, maxLength = 500): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return fallback;
  }
  return value.trim().slice(0, maxLength);
}

export function validateIncidentAnalysisRequest(
  payload: unknown
): { ok: true; data: IncidentAnalysisRequest } | { ok: false; errors: string[] } {
  if (!isPlainObject(payload)) {
    return { ok: false, errors: ['Request body must be a JSON object.'] };
  }

  const errors: string[] = [];

  const organizationName = asNonEmptyString(
    payload.organizationName,
    'organizationName',
    errors,
    150
  );
  const incidentName = asNonEmptyString(
    payload.incidentName,
    'incidentName',
    errors,
    200
  );

  const stageNum = payload.incidentStage;
  if (stageNum !== 1 && stageNum !== 2 && stageNum !== 3) {
    errors.push('incidentStage must be 1, 2, or 3.');
  }

  const scoreNum = payload.responseScore;
  if (
    typeof scoreNum !== 'number' ||
    !Number.isFinite(scoreNum) ||
    scoreNum < 0 ||
    scoreNum > 100
  ) {
    errors.push('responseScore must be a number between 0 and 100.');
  }

  if (!Array.isArray(payload.evidenceDiscovered)) {
    errors.push('evidenceDiscovered must be an array.');
  }
  if (!Array.isArray(payload.investigationFindings)) {
    errors.push('investigationFindings must be an array.');
  }
  if (!Array.isArray(payload.completedResponseActions)) {
    errors.push('completedResponseActions must be an array.');
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const evidenceDiscovered: EvidenceInput[] = (payload.evidenceDiscovered as unknown[])
    .slice(0, 25)
    .map((item, idx) => {
      if (!isPlainObject(item)) {
        errors.push(`evidenceDiscovered[${idx}] must be an object.`);
        return {
          eventId: '',
          timestamp: '',
          severity: '',
          evidenceType: '',
          title: '',
          description: '',
          investigationStatus: '',
        };
      }
      return {
        eventId: asNonEmptyString(item.eventId, `evidenceDiscovered[${idx}].eventId`, errors, 60),
        timestamp: asOptionalString(item.timestamp, 'Unknown timestamp', 60),
        severity: asOptionalString(item.severity, 'medium', 30),
        evidenceType: asNonEmptyString(
          item.evidenceType,
          `evidenceDiscovered[${idx}].evidenceType`,
          errors,
          80
        ),
        title: asOptionalString(item.title, 'Evidence Event', 200),
        description: asNonEmptyString(
          item.description,
          `evidenceDiscovered[${idx}].description`,
          errors,
          600
        ),
        investigationStatus: asOptionalString(item.investigationStatus, 'uninvestigated', 40),
      };
    });

  const investigationFindings: string[] = (payload.investigationFindings as unknown[])
    .slice(0, 30)
    .map((item, idx) =>
      asNonEmptyString(item, `investigationFindings[${idx}]`, errors, 500)
    );

  const completedResponseActions: CompletedActionInput[] = (
    payload.completedResponseActions as unknown[]
  )
    .slice(0, 20)
    .map((item, idx) => {
      if (!isPlainObject(item)) {
        errors.push(`completedResponseActions[${idx}] must be an object.`);
        return {
          actionId: '',
          label: '',
          outcome: '',
          consequence: '',
          performedAt: '',
        };
      }
      return {
        actionId: asNonEmptyString(
          item.actionId,
          `completedResponseActions[${idx}].actionId`,
          errors,
          80
        ),
        label: asNonEmptyString(
          item.label,
          `completedResponseActions[${idx}].label`,
          errors,
          160
        ),
        outcome: asOptionalString(item.outcome, 'effective', 40),
        consequence: asOptionalString(item.consequence, 'Action recorded.', 400),
        performedAt: asOptionalString(item.performedAt, 'Unknown time', 60),
      };
    });

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      organizationName,
      incidentName,
      incidentStage: stageNum as 1 | 2 | 3,
      incidentSeverity: asOptionalString(payload.incidentSeverity, 'medium', 30),
      incidentStatus: asOptionalString(payload.incidentStatus, 'investigating', 40),
      evidenceDiscovered,
      investigationFindings,
      completedResponseActions,
      responseScore: Math.round(scoreNum as number),
    },
  };
}
