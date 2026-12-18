import { GoogleGenAI, Type } from '@google/genai';
import { GEMINI_MODEL, getGeminiApiKey } from '../config/env.js';
import type {
  IncidentAnalysisReport,
  IncidentAnalysisRequest,
} from '../types/aiAnalysis.js';

const SYSTEM_INSTRUCTION = `You are a senior cybersecurity incident response (IR) advisor assisting a SOC analyst inside BREACHLAB AI, a training simulator.
RULES:
1. Analyze and explain the fictional training simulation state provided to you.
2. Provide strictly read-only, educational analysis and debrief commentary.
3. Never instruct or claim to execute real-world cybersecurity scans, exploits, or containment actions.
4. Never attempt to modify the simulation score or mark response actions as completed; treat the provided score and action list as authoritative.
5. Ground every observation strictly in the provided evidence, findings, and completed actions.`;

function buildAnalysisPrompt(input: IncidentAnalysisRequest): string {
  const evidenceBlock =
    input.evidenceDiscovered.length > 0
      ? input.evidenceDiscovered
          .map(
            (ev) =>
              `- [${ev.eventId}] (${ev.severity.toUpperCase()} | ${ev.evidenceType} | ${ev.investigationStatus} | ${ev.timestamp}) ${ev.title}: ${ev.description}`
          )
          .join('\n')
      : '- No evidence items discovered yet.';

  const findingsBlock =
    input.investigationFindings.length > 0
      ? input.investigationFindings.map((f) => `- ${f}`).join('\n')
      : '- No formal investigation findings recorded yet.';

  const actionsBlock =
    input.completedResponseActions.length > 0
      ? input.completedResponseActions
          .map(
            (a) =>
              `- (${a.performedAt}) [${a.outcome.toUpperCase()}] ${a.label}: ${a.consequence}`
          )
          .join('\n')
      : '- No response actions completed yet.';

  return [
    `Analyze the following cybersecurity incident simulation state:`,
    ``,
    `Organization: ${input.organizationName}`,
    `Incident: ${input.incidentName}`,
    `Current Stage: Stage ${input.incidentStage} of 3`,
    `Current Severity: ${input.incidentSeverity}`,
    `Incident Status: ${input.incidentStatus}`,
    `Deterministic Response Score: ${input.responseScore}/100`,
    ``,
    `Evidence Discovered:`,
    evidenceBlock,
    ``,
    `Investigation Findings:`,
    findingsBlock,
    ``,
    `Completed Response Actions:`,
    actionsBlock,
    ``,
    `Provide a clear, concise, realistic SOC debrief covering: incidentSummary, likelyAttackExplanation, evidenceAnalysis, impactAssessment, responseEffectiveness, remainingRisks (array), recommendedNextSteps (array), and professionalIncidentDebrief.`,
  ].join('\n');
}

export class GeminiNotConfiguredError extends Error {
  constructor() {
    super('Gemini AI service is not configured on the server.');
    this.name = 'GeminiNotConfiguredError';
  }
}

export class GeminiUpstreamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GeminiUpstreamError';
  }
}

export async function analyzeIncidentWithGemini(
  input: IncidentAnalysisRequest
): Promise<IncidentAnalysisReport> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new GeminiNotConfiguredError();
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: buildAnalysisPrompt(input),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.25,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            incidentSummary: { type: Type.STRING },
            likelyAttackExplanation: { type: Type.STRING },
            evidenceAnalysis: { type: Type.STRING },
            impactAssessment: { type: Type.STRING },
            responseEffectiveness: { type: Type.STRING },
            remainingRisks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            recommendedNextSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            professionalIncidentDebrief: { type: Type.STRING },
          },
          required: [
            'incidentSummary',
            'likelyAttackExplanation',
            'evidenceAnalysis',
            'impactAssessment',
            'responseEffectiveness',
            'remainingRisks',
            'recommendedNextSteps',
            'professionalIncidentDebrief',
          ],
        },
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new GeminiUpstreamError('Gemini returned an empty response.');
    }

    const parsed = JSON.parse(rawText) as Partial<IncidentAnalysisReport>;
    if (
      typeof parsed.incidentSummary !== 'string' ||
      typeof parsed.likelyAttackExplanation !== 'string' ||
      typeof parsed.evidenceAnalysis !== 'string' ||
      typeof parsed.impactAssessment !== 'string' ||
      typeof parsed.responseEffectiveness !== 'string' ||
      !Array.isArray(parsed.remainingRisks) ||
      !Array.isArray(parsed.recommendedNextSteps) ||
      typeof parsed.professionalIncidentDebrief !== 'string'
    ) {
      throw new GeminiUpstreamError('Gemini response did not match the expected JSON structure.');
    }

    return {
      incidentSummary: parsed.incidentSummary,
      likelyAttackExplanation: parsed.likelyAttackExplanation,
      evidenceAnalysis: parsed.evidenceAnalysis,
      impactAssessment: parsed.impactAssessment,
      responseEffectiveness: parsed.responseEffectiveness,
      remainingRisks: parsed.remainingRisks.filter((item) => typeof item === 'string'),
      recommendedNextSteps: parsed.recommendedNextSteps.filter(
        (item) => typeof item === 'string'
      ),
      professionalIncidentDebrief: parsed.professionalIncidentDebrief,
      model: GEMINI_MODEL,
      generatedAt: new Date().toISOString(),
    };
  } catch (err) {
    if (err instanceof GeminiNotConfiguredError || err instanceof GeminiUpstreamError) {
      throw err;
    }
    const safeMessage =
      err instanceof Error
        ? err.message.replace(/AIza[0-9A-Za-z_-]+/g, '[REDACTED]')
        : 'Unknown upstream AI error';
    console.error('[GeminiService] Analysis request failed:', safeMessage);
    throw new GeminiUpstreamError(
      'Unable to complete Gemini AI analysis at this time. Verify server API key and connectivity.'
    );
  }
}
