import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  fetchBackendHealth,
  requestAiIncidentAnalysis,
} from '../../services/aiAnalysisClient';
import type {
  AiIncidentAnalysisReport,
  BackendHealthStatus,
} from '../../types/aiAnalysis';
import type { SimulationState } from '../../types/simulation';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card, CardHeader } from '../ui/Card';

interface AiAnalysisPanelProps {
  simulation: SimulationState;
}

export function AiAnalysisPanel({ simulation }: AiAnalysisPanelProps) {
  const [health, setHealth] = useState<BackendHealthStatus | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AiIncidentAnalysisReport | null>(null);

  const checkHealth = async () => {
    setHealthError(null);
    try {
      const status = await fetchBackendHealth();
      setHealth(status);
    } catch {
      setHealth(null);
      setHealthError('Backend API is offline or unreachable on /api/health.');
    }
  };

  useEffect(() => {
    void checkHealth();
  }, []);

  const handleGenerateAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    try {
      const res = await requestAiIncidentAnalysis(simulation);
      setAnalysis(res.analysis);
    } catch (err) {
      setAnalysisError(
        err instanceof Error ? err.message : 'Unable to generate AI incident analysis.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Gemini AI Incident Debrief (Read-Only Advisory)"
        subtitle="Server-side analysis grounded in your current simulation state; deterministic scores are never altered by AI"
        icon={<Bot className="h-4 w-4" />}
        action={
          <div className="flex flex-wrap items-center gap-2">
            {health ? (
              <Badge tone={health.geminiConfigured ? 'emerald' : 'amber'} dot>
                {health.geminiConfigured
                  ? `API Ready (${health.model})`
                  : 'Server Ready • Key Not Set'}
              </Badge>
            ) : (
              <Badge tone="red" dot>
                Backend Offline
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              icon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={checkHealth}
            >
              Check Health
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={isAnalyzing}
              icon={
                isAnalyzing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )
              }
              onClick={handleGenerateAnalysis}
            >
              {isAnalyzing ? 'Analyzing...' : 'Generate AI Analysis'}
            </Button>
          </div>
        }
      />

      <div className="space-y-4 p-5">
        {healthError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>
              {healthError} Start the backend with <code className="font-mono">npm run dev:server</code>{' '}
              or <code className="font-mono">npm run dev:all</code>.
            </span>
          </div>
        )}

        {analysisError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-500/35 bg-red-500/10 p-3.5 text-xs text-red-200"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
            <span>{analysisError}</span>
          </div>
        )}

        {!analysis && !analysisError && (
          <div className="rounded-xl border border-slate-800 bg-[#080f1e] p-4 text-xs leading-relaxed text-slate-400">
            Click <strong className="text-slate-200">Generate AI Analysis</strong> to send the
            current NovaTech Solutions simulation snapshot (Stage {simulation.stage}/3, Score{' '}
            {simulation.score}/100, discovered evidence, and completed actions) to{' '}
            <code className="font-mono text-blue-300">POST /api/ai/incident-analysis</code>.
          </div>
        )}

        {analysis && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
              <span>Model: {analysis.model}</span>
              <span>Generated: {new Date(analysis.generatedAt).toLocaleString()}</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#080f1e] p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blue-300">
                  Incident Summary
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {analysis.incidentSummary}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#080f1e] p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blue-300">
                  Likely Attack Explanation
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {analysis.likelyAttackExplanation}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#080f1e] p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blue-300">
                  Evidence Analysis
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {analysis.evidenceAnalysis}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#080f1e] p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-blue-300">
                  Impact Assessment
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {analysis.impactAssessment}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#080f1e] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-blue-300">
                Response Effectiveness
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                {analysis.responseEffectiveness}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-[#080f1e] p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-amber-300">
                  Remaining Risks
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                  {analysis.remainingRisks.map((risk) => (
                    <li key={risk}>{risk}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#080f1e] p-4">
                <p className="font-mono text-[11px] uppercase tracking-wider text-emerald-300">
                  Recommended Next Steps
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                  {analysis.recommendedNextSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-blue-500/25 bg-blue-500/10 p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-blue-300">
                Professional Incident Debrief
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-100">
                {analysis.professionalIncidentDebrief}
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
