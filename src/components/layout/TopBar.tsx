import { Menu, RotateCcw, ShieldCheck } from 'lucide-react';
import { NOVATECH_SCENARIO_INFO } from '../../data/novatechSimulation';
import type { NavPageId } from '../../types/incident';
import type { SimulationState } from '../../types/simulation';
import { Button } from '../ui/Button';
import { NAV_ITEMS } from './Sidebar';

interface TopBarProps {
  activePage: NavPageId;
  simulation: SimulationState;
  onResetSimulation: () => void;
  onOpenMobileMenu: () => void;
}

export function TopBar({
  activePage,
  simulation,
  onResetSimulation,
  onOpenMobileMenu,
}: TopBarProps) {
  const currentNav = NAV_ITEMS.find((item) => item.id === activePage);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-800/80 bg-[#080f1e]/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg border border-slate-800 bg-[#0c1426] p-2 text-slate-300 hover:bg-[#111c34] hover:text-slate-100 lg:hidden cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-sm">
          <span className="hidden font-mono text-xs text-slate-500 sm:inline">BREACHLAB /</span>
          <span className="font-semibold text-slate-100">
            {currentNav ? currentNav.label : 'Dashboard'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="hidden items-center gap-2 rounded-lg border border-slate-800 bg-[#0c1426] px-3 py-1.5 font-mono text-xs text-slate-300 md:flex">
          <span className="text-slate-400">{NOVATECH_SCENARIO_INFO.company}</span>
          <span className="text-slate-600">•</span>
          <span className="text-blue-300">Stage {simulation.stage}/3</span>
          <span className="text-slate-600">•</span>
          <span className="font-semibold text-slate-100">{simulation.score}/100</span>
        </div>

        <Button
          variant="secondary"
          size="sm"
          icon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={onResetSimulation}
        >
          <span className="hidden sm:inline">Reset Simulation</span>
          <span className="sm:hidden">Reset</span>
        </Button>

        <div className="hidden items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 font-mono text-[11px] font-medium text-blue-300 sm:inline-flex">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>SOC SANDBOX</span>
        </div>
      </div>
    </header>
  );
}
