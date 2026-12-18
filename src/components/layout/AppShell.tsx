import { useState, type ReactNode } from 'react';
import type { NavPageId } from '../../types/incident';
import type { SimulationState } from '../../types/simulation';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppShellProps {
  activePage: NavPageId;
  onNavigate: (page: NavPageId) => void;
  simulation: SimulationState;
  onResetSimulation: () => void;
  children: ReactNode;
}

export function AppShell({
  activePage,
  onNavigate,
  simulation,
  onResetSimulation,
  children,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#060b16] text-slate-100">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        simulation={simulation}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activePage={activePage}
          simulation={simulation}
          onResetSimulation={onResetSimulation}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main className="soc-grid-bg flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
