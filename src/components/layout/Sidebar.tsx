import React, { useState } from 'react';
import {
  LayoutDashboard,
  Plane,
  RotateCcw,
  Boxes,
  Users,
  AlertTriangle,
  BarChart3,
  FileSpreadsheet,
  Bell,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { useRole } from '../../context/RoleContext';
import { useTurnaround } from '../../context/TurnaroundContext';
import type { UserRole } from '../../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const { role, setRole, roleName, permissions } = useRole();
  const { notifications } = useTurnaround();
  const [collapsed, setCollapsed] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const sections = [
    {
      label: 'Operations',
      items: [
        { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, allowed: true },
        { id: 'flights', label: 'Flights', icon: Plane, allowed: true },
        { id: 'turnarounds', label: 'Turnaround Engine', icon: RotateCcw, allowed: true },
        { id: 'ground-ops', label: 'Ground Dispatch', icon: Boxes, allowed: true },
      ],
    },
    {
      label: 'Resources',
      items: [
        { id: 'teams', label: 'Ground Teams', icon: Users, allowed: true },
        { id: 'delays', label: 'Delay Log', icon: AlertTriangle, allowed: permissions.canLogDelays },
      ],
    },
    {
      label: 'Reporting',
      items: [
        { id: 'analytics', label: 'Analytics', icon: BarChart3, allowed: permissions.canViewAnalytics },
        { id: 'reports', label: 'Reports & Audit', icon: FileSpreadsheet, allowed: permissions.canGenerateReports },
      ],
    },
    {
      label: 'System',
      items: [
        {
          id: 'notifications',
          label: 'Alerts',
          icon: Bell,
          allowed: true,
          badge: unreadCount > 0 ? unreadCount : undefined,
        },
        { id: 'settings', label: 'Settings', icon: Settings, allowed: permissions.canManageSettings },
      ],
    },
  ];

  const initials = roleName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/35 backdrop-blur-xs lg:hidden no-print"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`${
          collapsed ? 'lg:w-[72px]' : 'lg:w-64'
        } w-64 bg-white border-r border-[#DBEAFE] flex flex-col h-screen fixed lg:sticky top-0 left-0 z-40 select-none transition-all duration-200 no-print ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/ba-areo-logo.jpg"
              alt="BA AREO Logo"
              className="w-9 h-9 rounded-xl object-cover border border-[#DBEAFE] shadow-2xs shrink-0"
            />
            {!collapsed && (
              <div className="min-w-0">
                <span className="font-bold text-slate-900 text-sm tracking-tight block truncate">
                  BA AREO
                </span>
                <span className="text-[11px] text-slate-400 font-medium block leading-none mt-0.5">
                  Airport Operations
                </span>
              </div>
            )}
          </div>

          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>

          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {sections.map((section) => {
          const visibleItems = section.items.filter((i) => i.allowed);
          if (visibleItems.length === 0) return null;

          return (
            <div key={section.label}>
              {!collapsed && (
                <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {section.label}
                </p>
              )}
              <div className="space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    activeTab === item.id ||
                    (item.id === 'flights' && activeTab === 'flight-detail');
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        onCloseMobile?.();
                      }}
                      title={collapsed ? item.label : undefined}
                      className={`w-full flex items-center ${
                        collapsed ? 'justify-center px-2' : 'justify-between px-3'
                      } py-2.5 rounded-xl text-[13px] transition-colors duration-200 group ${
                        isActive
                          ? 'bg-[#1E3A8A] text-white font-semibold shadow-sm shadow-blue-950/15'
                          : 'text-slate-600 hover:bg-blue-50/70 hover:text-[#1E3A8A] font-medium'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#93C5FD]' : 'text-slate-400 group-hover:text-[#1E3A8A]'
                          }`}
                        />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </div>
                      {!collapsed && item.badge !== undefined && (
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded-full ${
                            isActive
                              ? 'bg-white/15 text-white'
                              : 'bg-rose-50 text-rose-600 border border-rose-200/80'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Compact User / Role Footer + Mobile Role Switcher */}
      <div className="p-3 border-t border-slate-100 space-y-2">
        <div className="sm:hidden">
          <select
            id="sidebar-mobile-role-select"
            name="mobileRole"
            aria-label="Active User Role"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="w-full bg-slate-50 border border-[#DBEAFE] rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="MANAGER">Operations Manager</option>
            <option value="STAFF">Ground Ops Staff</option>
            <option value="COORDINATOR">Airline Coordinator</option>
            <option value="ADMIN">System Admin</option>
          </select>
        </div>
        <div
          className={`flex items-center ${
            collapsed ? 'justify-center' : 'gap-2.5 px-2.5 py-2'
          } rounded-xl bg-slate-50/90 border border-slate-200/70`}
        >
          <div className="w-8 h-8 rounded-lg bg-[#1E3A8A] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {initials}
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">{roleName}</p>
              <p className="text-[10px] text-slate-500 truncate">Terminal OCC</p>
            </div>
          )}
        </div>
      </div>
    </aside>
    </>
  );
};
