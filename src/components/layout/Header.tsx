import React, { useState } from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { useRole } from '../../context/RoleContext';
import type { UserRole } from '../../types';
import { Play, Pause, RotateCcw, Bell, ChevronDown, Menu } from 'lucide-react';
import { ConfirmModal } from '../common/ConfirmModal';

interface HeaderProps {
  activeTab: string;
  onOpenNotifications: () => void;
  onOpenMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onOpenNotifications, onOpenMobileMenu }) => {
  const {
    isSimulating,
    simSpeed,
    simTime,
    toggleSimulating,
    setSimSpeed,
    resetSimulationData,
    notifications,
  } = useTurnaround();
  const { role, setRole } = useRole();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const rolesList: { id: UserRole; label: string }[] = [
    { id: 'MANAGER', label: 'Operations Manager' },
    { id: 'STAFF', label: 'Ground Ops Staff' },
    { id: 'COORDINATOR', label: 'Airline Coordinator' },
    { id: 'ADMIN', label: 'System Admin' },
  ];

  const getTabTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard':
        return 'Operations Overview';
      case 'flights':
        return 'Flight Schedule';
      case 'flight-detail':
        return 'Flight Dossier';
      case 'turnarounds':
        return 'Turnaround Execution';
      case 'ground-ops':
        return 'Ground Dispatch';
      case 'teams':
        return 'Ground Teams';
      case 'delays':
        return 'Delay Log';
      case 'analytics':
        return 'Performance Analytics';
      case 'reports':
        return 'Executive Reports & Audit';
      case 'notifications':
        return 'Alerts';
      case 'settings':
        return 'Settings';
      default:
        return 'Operations Control';
    }
  };

  return (
    <header className="h-16 bg-white/85 backdrop-blur-md border-b border-[#DBEAFE] px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-20 no-print">
      {/* Left: Mobile Menu + Page Title + Live UTC */}
      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
        {onOpenMobileMenu && (
          <button
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 shrink-0"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}
        <h2 className="text-sm sm:text-[15px] font-bold text-slate-900 tracking-tight truncate">
          {getTabTitle(activeTab)}
        </h2>
        <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-100/80 text-[11px] font-mono tabular-nums text-slate-600">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isSimulating ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
            }`}
          />
          <span>{simTime.toISOString().substring(11, 19)} UTC</span>
        </div>
      </div>

      {/* Right: Simulation Segmented Pill + Role + Bell */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <div className="flex items-center bg-slate-100/90 border border-slate-200/70 rounded-xl p-1 text-xs">
          <button
            onClick={toggleSimulating}
            className={`px-2 sm:px-2.5 py-1 rounded-lg font-semibold inline-flex items-center gap-1.5 transition-all ${
              isSimulating
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Pause or resume simulation clock"
          >
            {isSimulating ? (
              <Pause className="w-3 h-3 text-emerald-600" />
            ) : (
              <Play className="w-3 h-3 text-slate-600" />
            )}
            <span>{isSimulating ? 'Live' : 'Paused'}</span>
          </button>

          <div className="hidden sm:block h-3.5 w-px bg-slate-200 mx-1" />

          <div className="hidden sm:flex items-center">
            {[1, 5, 10].map((s) => (
              <button
                key={s}
                onClick={() => setSimSpeed(s)}
                className={`px-2 py-1 rounded-lg font-mono text-[11px] font-semibold transition-all ${
                  simSpeed === s
                    ? 'bg-[#1E3A8A] text-white shadow-2xs'
                    : 'text-slate-500 hover:text-[#1E3A8A]'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          <button
            onClick={() => setConfirmResetOpen(true)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 transition-colors ml-0.5"
            title="Reset simulation data"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="hidden sm:flex items-center relative">
          <select
            id="header-role-select"
            name="role"
            aria-label="Active User Role"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="appearance-none bg-white hover:bg-slate-50 border border-[#DBEAFE] rounded-xl pl-3.5 pr-8 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            {rolesList.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5" />
        </div>

        <button
          onClick={onOpenNotifications}
          className="relative p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-[#DBEAFE] text-slate-600 hover:text-slate-900 transition-colors"
          title="Operational Alerts"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-[#EA580C] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center ring-2 ring-white">
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      <ConfirmModal
        isOpen={confirmResetOpen}
        title="Reset Simulation Data?"
        message="This will restore all flights, turnarounds, gates, fleet, delays, and alerts back to the baseline airport schedule."
        confirmLabel="Reset Data"
        onConfirm={resetSimulationData}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </header>
  );
};
