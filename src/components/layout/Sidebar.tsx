import {
  Activity,
  ChevronRight,
  FileText,
  GitBranch,
  LayoutDashboard,
  Play,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { NOVATECH_SCENARIO_INFO } from '../../data/novatechSimulation';
import type { NavPageId } from '../../types/incident';
import type { SimulationState } from '../../types/simulation';
import { SeverityBadge } from '../ui/Badge';

interface SidebarProps {
  activePage: NavPageId;
  onNavigate: (page: NavPageId) => void;
  simulation: SimulationState;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export interface NavItemConfig {
  id: NavPageId;
  label: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'start-simulation', label: 'Start Simulation', icon: Play },
  { id: 'investigation', label: 'Investigation', icon: Search },
  { id: 'attack-storyboard', label: 'Attack Storyboard', icon: GitBranch },
  { id: 'incident-report', label: 'Incident Report', icon: FileText },
];

export function Sidebar({
  activePage,
  onNavigate,
  simulation,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (page: NavPageId) => {
    onNavigate(page);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-800/90 bg-[#080f1e] transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-3 text-left cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/35 bg-blue-500/15 text-blue-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold tracking-wider text-slate-100">
                  BREACHLAB
                </span>
                <span className="rounded border border-blue-500/30 bg-blue-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-blue-300">
                  AI
                </span>
              </div>
              <p className="font-mono text-[11px] text-slate-400">SOC Response Platform</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 lg:hidden cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5" aria-label="Main Navigation">
          <p className="px-3 pb-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-500">
            SOC Workspace
          </p>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'border border-blue-500/35 bg-blue-500/12 text-blue-300'
                    : 'border border-transparent text-slate-400 hover:bg-[#101b33] hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {isActive && <ChevronRight className="h-4 w-4 text-blue-400" />}
              </button>
            );
          })}
        </nav>

        {/* Active Simulation Card */}
        <div className="border-t border-slate-800/80 p-4">
          <button
            type="button"
            onClick={() => handleSelect('investigation')}
            className="w-full rounded-xl border border-slate-800 bg-[#0c1426] p-3.5 text-left transition-colors duration-150 hover:border-blue-500/40 hover:bg-[#101b33] cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-blue-400">
                <Activity className="h-3.5 w-3.5" />
                STAGE {simulation.stage}/3
              </span>
              <SeverityBadge severity={simulation.severity} />
            </div>
            <p className="mt-2 truncate text-xs font-semibold text-slate-100">
              {NOVATECH_SCENARIO_INFO.company}
            </p>
            <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-slate-400">
              <span>{NOVATECH_SCENARIO_INFO.id}</span>
              <span className="text-blue-300">Score {simulation.score}/100</span>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
}
