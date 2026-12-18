import { useEffect, useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import { AppShell } from './components/layout/AppShell';
import {
  advanceSimulationStage,
  createInitialSimulationState,
  investigateSimulationEvent,
  loadSimulationState,
  performResponseAction,
  resetSimulation,
  saveSimulationState,
} from './engine/simulationEngine';
import { AttackStoryboardPage } from './pages/AttackStoryboardPage';
import { DashboardPage } from './pages/DashboardPage';
import { IncidentReportPage } from './pages/IncidentReportPage';
import { InvestigationPage } from './pages/InvestigationPage';
import { StartSimulationPage } from './pages/StartSimulationPage';
import type { NavPageId } from './types/incident';
import type { ResponseActionId, SimulationState } from './types/simulation';

export function App() {
  const [activePage, setActivePage] = useState<NavPageId>('dashboard');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [simulation, setSimulation] = useState<SimulationState>(() =>
    createInitialSimulationState()
  );

  useEffect(() => {
    const { state, error } = loadSimulationState();
    setSimulation(state);
    setStorageError(error);
    setIsLoading(false);
  }, []);

  const commitSimulation = (nextState: SimulationState) => {
    setSimulation(nextState);
    const saveErr = saveSimulationState(nextState);
    if (saveErr) {
      setStorageError(saveErr);
    }
  };

  const handleInvestigateEvent = (eventId: string) => {
    commitSimulation(investigateSimulationEvent(simulation, eventId));
  };

  const handlePerformAction = (actionId: ResponseActionId) => {
    commitSimulation(performResponseAction(simulation, actionId));
  };

  const handleAdvanceStage = () => {
    commitSimulation(advanceSimulationStage(simulation));
  };

  const handleResetSimulation = () => {
    const fresh = resetSimulation();
    setSimulation(fresh);
    setStorageError(null);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#060b16] text-slate-200">
        <Loader2 className="h-7 w-7 animate-spin text-blue-400" />
        <p className="font-mono text-xs tracking-wider text-slate-400">
          INITIALIZING BREACHLAB SIMULATION ENGINE...
        </p>
      </div>
    );
  }

  return (
    <AppShell
      activePage={activePage}
      onNavigate={setActivePage}
      simulation={simulation}
      onResetSimulation={handleResetSimulation}
    >
      {storageError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
            <span>{storageError}</span>
          </div>
          <button
            type="button"
            onClick={() => setStorageError(null)}
            className="rounded border border-red-500/30 px-2 py-1 font-mono text-[11px] hover:bg-red-500/20 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {activePage === 'dashboard' && (
        <DashboardPage
          simulation={simulation}
          onStartNewSimulation={() => setActivePage('start-simulation')}
          onNavigate={setActivePage}
          onResetSimulation={handleResetSimulation}
        />
      )}

      {activePage === 'start-simulation' && (
        <StartSimulationPage
          simulation={simulation}
          onStartInvestigation={() => setActivePage('investigation')}
          onResetSimulation={handleResetSimulation}
        />
      )}

      {activePage === 'investigation' && (
        <InvestigationPage
          simulation={simulation}
          onInvestigateEvent={handleInvestigateEvent}
          onPerformAction={handlePerformAction}
          onAdvanceStage={handleAdvanceStage}
          onResetSimulation={handleResetSimulation}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'attack-storyboard' && (
        <AttackStoryboardPage
          simulation={simulation}
          onResetSimulation={handleResetSimulation}
          onNavigate={setActivePage}
        />
      )}

      {activePage === 'incident-report' && (
        <IncidentReportPage
          simulation={simulation}
          onResetSimulation={handleResetSimulation}
        />
      )}
    </AppShell>
  );
}

export default App;
