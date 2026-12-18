import {
  INITIAL_SIMULATION_EVENTS,
  NOVATECH_SCENARIO_INFO,
  RESPONSE_ACTIONS,
  SIMULATION_STAGES,
} from '../data/novatechSimulation';
import type {
  BusinessImpactState,
  CompletedActionRecord,
  ResponseActionDefinition,
  ResponseActionId,
  ScoreEvent,
  SimulationEvent,
  SimulationStageMeta,
  SimulationStageNumber,
  SimulationState,
} from '../types/simulation';

export const SIMULATION_STORAGE_KEY = 'breachlab_novatech_sim_v1';
const BASE_SCORE = 20;

function cloneInitialEvents(): SimulationEvent[] {
  return INITIAL_SIMULATION_EVENTS.map((ev) => ({
    ...ev,
    indicators: ev.indicators.map((ind) => ({ ...ind })),
  }));
}

function formatTickTimestamp(tick: number): string {
  const baseMinutes = 14 + tick * 2;
  const hours = 9 + Math.floor(baseMinutes / 60);
  const mins = baseMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:00 UTC`;
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, value));
}

function appendScoreEvent(
  history: ScoreEvent[],
  currentScore: number,
  points: number,
  category: 'award' | 'deduction',
  reason: string,
  tick: number
): { score: number; scoreHistory: ScoreEvent[] } {
  const signedPoints = category === 'award' ? Math.abs(points) : -Math.abs(points);
  const nextScore = clampScore(currentScore + signedPoints);
  const entry: ScoreEvent = {
    id: `SCR-${history.length + 1}`,
    timestamp: formatTickTimestamp(tick),
    points: signedPoints,
    category,
    reason,
  };
  return {
    score: nextScore,
    scoreHistory: [...history, entry],
  };
}

function computeBusinessImpact(state: SimulationState): BusinessImpactState {
  let disruptionPercent = 8;
  const notes: string[] = [];

  if (state.stage === 1 && !state.domainBlocked) {
    notes.push('Phishing lure active in Alex Morgan’s inbox.');
  }
  if (state.stage >= 2 && (!state.accountDisabled || !state.sessionsRevoked)) {
    disruptionPercent += 22;
    notes.push('Unauthorized external session active on Alex Morgan’s account.');
  }
  if (state.stage === 3 && !state.filesReviewed) {
    disruptionPercent += 25;
    notes.push('Unverified Finance & HR file exposure risk requiring DLP audit.');
  }
  if (state.accountDisabled) {
    disruptionPercent += 10;
    notes.push('Alex Morgan’s M365/SSO account temporarily disabled for containment.');
  }
  if (state.deviceIsolated) {
    disruptionPercent += 18;
    notes.push('NT-LAPTOP-07 network-isolated (+18% temporary Finance ops disruption).');
  }
  if (state.domainBlocked) {
    notes.push('Suspicious domain novatech-payables.example blocked across NovaTech DNS/Mail.');
  }
  if (state.filesReviewed) {
    notes.push('SharePoint access audit completed; exposure scope verified.');
  }
  if (state.teamNotified) {
    notes.push('NovaTech Security & IR Lead notified for remediation closure.');
  }

  disruptionPercent = Math.min(100, disruptionPercent);

  let disruptionLevel: BusinessImpactState['disruptionLevel'] = 'Minimal';
  if (disruptionPercent >= 60) disruptionLevel = 'Severe';
  else if (disruptionPercent >= 40) disruptionLevel = 'High';
  else if (disruptionPercent >= 20) disruptionLevel = 'Moderate';

  let dataExposureRisk: BusinessImpactState['dataExposureRisk'] = 'Low';
  if (state.accountDisabled && state.sessionsRevoked && state.filesReviewed) {
    dataExposureRisk = state.delayPenaltyApplied ? 'Elevated' : 'None';
  } else if (state.stage === 3 && (!state.accountDisabled || !state.sessionsRevoked)) {
    dataExposureRisk = 'Critical';
  } else if (state.stage >= 2) {
    dataExposureRisk = 'Elevated';
  }

  return {
    disruptionLevel,
    disruptionPercent,
    dataExposureRisk,
    notes,
  };
}

function recomputeDerivedState(state: SimulationState): SimulationState {
  let next = { ...state };

  // Award Early Containment Bonus once if account & sessions contained without delay penalty
  if (
    next.accountDisabled &&
    next.sessionsRevoked &&
    !next.earlyContainmentAwarded &&
    !next.delayPenaltyApplied
  ) {
    const scored = appendScoreEvent(
      next.scoreHistory,
      next.score,
      10,
      'award',
      'Early containment bonus: stopped account & session access before uncontained data exposure.',
      next.tick
    );
    next.score = scored.score;
    next.scoreHistory = scored.scoreHistory;
    next.earlyContainmentAwarded = true;
  }

  const allCoreActionsDone =
    next.accountDisabled &&
    next.sessionsRevoked &&
    next.domainBlocked &&
    next.filesReviewed &&
    next.teamNotified;

  if (allCoreActionsDone) {
    next.status = 'resolved';
    next.severity = 'low';
  } else if (next.accountDisabled && next.sessionsRevoked) {
    next.status = 'contained';
    next.severity = next.stage === 3 && !next.filesReviewed ? 'medium' : 'low';
  } else if (next.stage === 3) {
    next.status = 'investigating';
    next.severity = 'critical';
  } else if (next.stage === 2) {
    next.status = 'investigating';
    next.severity = 'high';
  } else {
    next.status = 'active';
    next.severity = 'medium';
  }

  next.businessImpact = computeBusinessImpact(next);
  return next;
}

export function createInitialSimulationState(): SimulationState {
  const initial: SimulationState = {
    version: 1,
    scenarioId: NOVATECH_SCENARIO_INFO.id,
    stage: 1,
    severity: 'medium',
    status: 'active',
    tick: 0,
    accountDisabled: false,
    sessionsRevoked: false,
    deviceIsolated: false,
    domainBlocked: false,
    filesReviewed: false,
    teamNotified: false,
    earlyContainmentAwarded: false,
    delayPenaltyApplied: false,
    ignoredEvidencePenaltyApplied: false,
    events: cloneInitialEvents(),
    completedActions: [],
    score: BASE_SCORE,
    scoreHistory: [
      {
        id: 'SCR-0',
        timestamp: '09:14:00 UTC',
        points: BASE_SCORE,
        category: 'award',
        reason: 'Baseline SOC monitoring readiness at incident detection.',
      },
    ],
    businessImpact: {
      disruptionLevel: 'Minimal',
      disruptionPercent: 8,
      dataExposureRisk: 'Low',
      notes: ['Phishing lure active in Alex Morgan’s inbox.'],
    },
    lastFeedback: {
      type: 'info',
      title: 'Simulation Ready — Stage 1',
      message:
        'NovaTech Solutions mail gateway flagged a suspicious invoice email to Alex Morgan. Investigate the evidence card or take containment actions.',
    },
  };

  return recomputeDerivedState(initial);
}

export function getDiscoveredEvents(state: SimulationState): SimulationEvent[] {
  return state.events.filter(
    (ev) => ev.stage <= state.stage && (!ev.requiresFileReview || state.filesReviewed)
  );
}

export function getAvailableResponseActions(): ResponseActionDefinition[] {
  return RESPONSE_ACTIONS;
}

export function getStageDefinition(stage: SimulationStageNumber): SimulationStageMeta {
  return SIMULATION_STAGES[stage];
}

export function investigateSimulationEvent(
  state: SimulationState,
  eventId: string
): SimulationState {
  const discovered = getDiscoveredEvents(state);
  const target = discovered.find((ev) => ev.eventId === eventId);

  if (!target) {
    return {
      ...state,
      lastFeedback: {
        type: 'error',
        title: 'Evidence Not Discovered',
        message: `Event ${eventId} is not yet available in the current incident stage.`,
      },
    };
  }

  if (target.investigationStatus === 'investigated') {
    return {
      ...state,
      lastFeedback: {
        type: 'info',
        title: 'Already Investigated',
        message: `${target.eventId} (${target.evidenceType}) has already been examined.`,
      },
    };
  }

  const nextTick = state.tick + 1;
  const updatedEvents = state.events.map((ev) =>
    ev.eventId === eventId ? { ...ev, investigationStatus: 'investigated' as const } : ev
  );

  let scored = appendScoreEvent(
    state.scoreHistory,
    state.score,
    4,
    'award',
    `Investigated ${target.eventId} (${target.evidenceType}).`,
    nextTick
  );

  let nextStage = state.stage;
  let delayPenaltyApplied = state.delayPenaltyApplied;
  let feedbackTitle = `Investigated ${target.eventId}`;
  let feedbackMessage = `Evidence ${target.evidenceType} reviewed (+4 pts).`;
  let feedbackType: SimulationState['lastFeedback']['type'] = 'success';

  // Deterministic progression: inspecting Stage 1 phishing email uncovers Stage 2 compromise
  if (state.stage === 1 && eventId === 'EVT-NT-101') {
    nextStage = 2;
    feedbackTitle = 'Account Compromise Discovered (Stage 2)';
    feedbackMessage =
      'Email link telemetry shows Alex Morgan clicked the invoice lure. Unusual external login (EVT-NT-102) and unrecognized device (EVT-NT-103) discovered.';
    feedbackType = 'warning';
  } else if (state.stage === 2) {
    const stage2Events = updatedEvents.filter((ev) => ev.stage === 2);
    const allStage2Investigated = stage2Events.every(
      (ev) => ev.investigationStatus === 'investigated'
    );

    if (allStage2Investigated && (!state.accountDisabled || !state.sessionsRevoked)) {
      nextStage = 3;
      if (!delayPenaltyApplied) {
        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          8,
          'deduction',
          'Delayed containment: account or active sessions remained open while threat reached Stage 3.',
          nextTick
        );
        delayPenaltyApplied = true;
      }
      feedbackTitle = 'Escalated to Stage 3: Sensitive File Access';
      feedbackMessage =
        'While account/session access stayed open, the attacker accessed SharePoint Finance & HR files (EVT-NT-104) and triggered a DLP alert (EVT-NT-105). (-8 pts delayed containment)';
      feedbackType = 'error';
    }
  }

  const nextState: SimulationState = {
    ...state,
    tick: nextTick,
    stage: nextStage,
    events: updatedEvents,
    score: scored.score,
    scoreHistory: scored.scoreHistory,
    delayPenaltyApplied,
    lastFeedback: {
      type: feedbackType,
      title: feedbackTitle,
      message: feedbackMessage,
    },
  };

  return recomputeDerivedState(nextState);
}

export function advanceSimulationStage(state: SimulationState): SimulationState {
  if (state.stage >= 3) {
    return {
      ...state,
      lastFeedback: {
        type: 'info',
        title: 'Final Threat Stage Reached',
        message: 'Simulation is already at Stage 3. Complete containment and review actions.',
      },
    };
  }

  const nextTick = state.tick + 1;
  let scored = { score: state.score, scoreHistory: [...state.scoreHistory] };
  let delayPenaltyApplied = state.delayPenaltyApplied;
  let ignoredEvidencePenaltyApplied = state.ignoredEvidencePenaltyApplied;

  const uninvestigatedInCurrent = getDiscoveredEvents(state).filter(
    (ev) => ev.investigationStatus === 'uninvestigated'
  );

  if (uninvestigatedInCurrent.length > 0 && !ignoredEvidencePenaltyApplied) {
    scored = appendScoreEvent(
      scored.scoreHistory,
      scored.score,
      6,
      'deduction',
      `Ignored ${uninvestigatedInCurrent.length} uninvestigated evidence item(s) before threat escalated.`,
      nextTick
    );
    ignoredEvidencePenaltyApplied = true;
  }

  const nextStage = (state.stage + 1) as SimulationStageNumber;

  if (nextStage === 3 && (!state.accountDisabled || !state.sessionsRevoked) && !delayPenaltyApplied) {
    scored = appendScoreEvent(
      scored.scoreHistory,
      scored.score,
      8,
      'deduction',
      'Delayed response: uncontained account/sessions allowed Stage 3 sensitive file exposure.',
      nextTick
    );
    delayPenaltyApplied = true;
  }

  const nextState: SimulationState = {
    ...state,
    tick: nextTick,
    stage: nextStage,
    score: scored.score,
    scoreHistory: scored.scoreHistory,
    delayPenaltyApplied,
    ignoredEvidencePenaltyApplied,
    lastFeedback: {
      type: nextStage === 3 && (!state.accountDisabled || !state.sessionsRevoked) ? 'error' : 'warning',
      title: `Threat Progressed to Stage ${nextStage}`,
      message: SIMULATION_STAGES[nextStage].description,
    },
  };

  return recomputeDerivedState(nextState);
}

export function performResponseAction(
  state: SimulationState,
  actionId: ResponseActionId
): SimulationState {
  const actionDef = RESPONSE_ACTIONS.find((a) => a.id === actionId);
  if (!actionDef) {
    return {
      ...state,
      lastFeedback: {
        type: 'error',
        title: 'Invalid Response Action',
        message: `Unknown action identifier: ${actionId}`,
      },
    };
  }

  const alreadyCompletedEffective = state.completedActions.some(
    (rec) => rec.actionId === actionId && rec.outcome === 'effective'
  );
  if (alreadyCompletedEffective) {
    return {
      ...state,
      lastFeedback: {
        type: 'info',
        title: 'Action Already Completed',
        message: `"${actionDef.label}" has already been executed.`,
      },
    };
  }

  const nextTick = state.tick + 1;
  const timestamp = formatTickTimestamp(nextTick);
  let nextStage = state.stage;
  let accountDisabled = state.accountDisabled;
  let sessionsRevoked = state.sessionsRevoked;
  let deviceIsolated = state.deviceIsolated;
  let domainBlocked = state.domainBlocked;
  let filesReviewed = state.filesReviewed;
  let teamNotified = state.teamNotified;
  let ignoredEvidencePenaltyApplied = state.ignoredEvidencePenaltyApplied;

  let outcome: CompletedActionRecord['outcome'] = 'effective';
  let consequence = '';
  let pointsDelta = 0;
  let feedbackType: SimulationState['lastFeedback']['type'] = 'success';

  let scored = { score: state.score, scoreHistory: [...state.scoreHistory] };

  const emailInvestigated =
    state.events.find((e) => e.eventId === 'EVT-NT-101')?.investigationStatus === 'investigated';
  const investigatedCount = getDiscoveredEvents(state).filter(
    (e) => e.investigationStatus === 'investigated'
  ).length;

  switch (actionId) {
    case 'disable-account': {
      accountDisabled = true;
      if (state.stage === 1 && !emailInvestigated) {
        outcome = 'premature';
        pointsDelta = -5;
        consequence =
          'Disabled Alex Morgan’s account without investigating Stage 1 email evidence first; caused avoidable employee lockout.';
        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          5,
          'deduction',
          'Unnecessary premature account disablement before inspecting initial email evidence.',
          nextTick
        );
        nextStage = 2;
        feedbackType = 'warning';
      } else {
        outcome = 'effective';
        pointsDelta = 10;
        consequence =
          'Account alex.morgan@novatech-solutions.example disabled in IdP, preventing any further unauthorized sign-ins.';
        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          10,
          'award',
          'Disabled compromised employee account, blocking further simulated logins.',
          nextTick
        );
        if (state.stage === 1) {
          nextStage = 2;
        }
      }
      break;
    }

    case 'revoke-sessions': {
      sessionsRevoked = true;
      if (state.stage === 1) {
        outcome = 'premature';
        pointsDelta = -5;
        consequence =
          'Revoked sessions in Stage 1 before confirming an active compromise session.';
        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          5,
          'deduction',
          'Premature session revocation prior to discovering Stage 2 unusual login evidence.',
          nextTick
        );
        feedbackType = 'warning';
      } else {
        outcome = 'effective';
        pointsDelta = 10;
        consequence =
          'Active external session sess-9921-ext (185.220.101.74) terminated immediately.';
        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          10,
          'award',
          'Revoked active login sessions, terminating attacker’s live access.',
          nextTick
        );
      }
      break;
    }

    case 'isolate-device': {
      deviceIsolated = true;
      if (state.stage === 1) {
        outcome = 'premature';
        pointsDelta = -5;
        consequence =
          'Isolated NT-LAPTOP-07 before confirming device compromise (+18% business disruption).';
        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          5,
          'deduction',
          'Unnecessary device isolation in Stage 1 caused avoidable business disruption.',
          nextTick
        );
        feedbackType = 'warning';
      } else {
        outcome = 'effective';
        pointsDelta = 6;
        consequence =
          'Isolated NT-LAPTOP-07 and blocked unmanaged device tokens; stopped spread (+18% temporary Finance disruption).';
        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          6,
          'award',
          'Isolated affected device to prevent endpoint spread.',
          nextTick
        );
      }
      break;
    }

    case 'block-domain': {
      domainBlocked = true;
      if (emailInvestigated) {
        outcome = 'effective';
        pointsDelta = 8;
        consequence =
          'Blocked novatech-payables.example across DNS and email gateway after verifying spoofing indicators.';
        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          8,
          'award',
          'Blocked suspicious phishing domain novatech-payables.example.',
          nextTick
        );
      } else {
        outcome = 'partial';
        pointsDelta = 4;
        consequence =
          'Blocked novatech-payables.example, though email headers (EVT-NT-101) were not inspected first.';
        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          4,
          'award',
          'Blocked suspicious domain (partial credit: email evidence not yet reviewed).',
          nextTick
        );
        feedbackType = 'warning';
      }
      break;
    }

    case 'review-accessed-files': {
      filesReviewed = true;
      if (nextStage < 3) {
        nextStage = 3;
      }
      if (state.stage === 1) {
        outcome = 'partial';
        pointsDelta = 4;
        consequence =
          'Audited SharePoint logs early, uncovering Stage 2/3 file exposure evidence (EVT-NT-104, EVT-NT-105, EVT-NT-106).';
        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          4,
          'award',
          'Reviewed accessed files early, revealing hidden file exposure evidence.',
          nextTick
        );
        feedbackType = 'warning';
      } else {
        outcome = 'effective';
        pointsDelta = 10;
        consequence =
          'File audit completed: revealed EVT-NT-104, EVT-NT-105, and forensic manifest EVT-NT-106 confirming exposure scope.';
        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          10,
          'award',
          'Reviewed accessed SharePoint files and uncovered full exposure evidence.',
          nextTick
        );
      }
      break;
    }

    case 'notify-security-team': {
      if (investigatedCount === 0) {
        outcome = 'premature';
        pointsDelta = -5;
        consequence =
          'Escalated to security team with zero investigated evidence. Investigate alerts and re-notify with verified IOCs.';
        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          5,
          'deduction',
          'Unnecessary escalation: notified security team before investigating any evidence.',
          nextTick
        );
        feedbackType = 'warning';
      } else {
        teamNotified = true;
        const uninvestigatedHighOrCritical = getDiscoveredEvents({
          ...state,
          stage: nextStage,
          filesReviewed,
        }).filter(
          (ev) =>
            (ev.severity === 'high' || ev.severity === 'critical') &&
            ev.investigationStatus === 'uninvestigated'
        );

        scored = appendScoreEvent(
          scored.scoreHistory,
          scored.score,
          6,
          'award',
          'Notified NovaTech security team with incident brief and response status.',
          nextTick
        );
        pointsDelta = 6;

        if (uninvestigatedHighOrCritical.length >= 2 && !ignoredEvidencePenaltyApplied) {
          scored = appendScoreEvent(
            scored.scoreHistory,
            scored.score,
            6,
            'deduction',
            `Ignored important evidence: escalated while ${uninvestigatedHighOrCritical.length} high/critical alerts remained uninvestigated.`,
            nextTick
          );
          ignoredEvidencePenaltyApplied = true;
          pointsDelta = 0;
          outcome = 'partial';
          consequence =
            'Security team notified, but multiple high/critical alerts were still uninvestigated (-6 pts penalty).';
          feedbackType = 'warning';
        } else {
          outcome = 'effective';
          consequence =
            'NovaTech security team notified with verified IOCs, containment status, and exposure findings.';
        }
      }
      break;
    }
  }

  const record: CompletedActionRecord = {
    actionId,
    label: actionDef.label,
    performedAt: timestamp,
    outcome,
    consequence,
    pointsDelta,
  };

  // Replace earlier premature attempt of same action if now effective, else append
  const filteredActions = state.completedActions.filter((a) => a.actionId !== actionId);

  const nextState: SimulationState = {
    ...state,
    tick: nextTick,
    stage: nextStage,
    accountDisabled,
    sessionsRevoked,
    deviceIsolated,
    domainBlocked,
    filesReviewed,
    teamNotified,
    ignoredEvidencePenaltyApplied,
    completedActions: [...filteredActions, record],
    score: scored.score,
    scoreHistory: scored.scoreHistory,
    lastFeedback: {
      type: feedbackType,
      title: actionDef.label,
      message: consequence,
    },
  };

  return recomputeDerivedState(nextState);
}

export function resetSimulation(): SimulationState {
  clearSimulationState();
  const fresh = createInitialSimulationState();
  saveSimulationState(fresh);
  return fresh;
}

export function loadSimulationState(): { state: SimulationState; error: string | null } {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { state: createInitialSimulationState(), error: null };
    }
    const raw = window.localStorage.getItem(SIMULATION_STORAGE_KEY);
    if (!raw) {
      return { state: createInitialSimulationState(), error: null };
    }
    const parsed = JSON.parse(raw) as Partial<SimulationState>;
    if (
      !parsed ||
      parsed.version !== 1 ||
      typeof parsed.score !== 'number' ||
      !Array.isArray(parsed.events) ||
      !Array.isArray(parsed.completedActions)
    ) {
      return {
        state: createInitialSimulationState(),
        error: 'Saved simulation progress was invalid and has been safely reset.',
      };
    }
    return { state: parsed as SimulationState, error: null };
  } catch {
    return {
      state: createInitialSimulationState(),
      error: 'Could not read saved simulation state from localStorage; loaded fresh simulation.',
    };
  }
}

export function saveSimulationState(state: SimulationState): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    window.localStorage.setItem(SIMULATION_STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch {
    return 'Unable to persist simulation progress to localStorage.';
  }
}

export function clearSimulationState(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(SIMULATION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors on clear
  }
}
