import React, { useState, useEffect } from 'react';
import { RoleProvider, useRole } from './context/RoleContext';
import { TurnaroundProvider, useTurnaround } from './context/TurnaroundContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { NotificationDrawer } from './components/layout/NotificationDrawer';

// Module Views
import { DashboardView } from './components/dashboard/DashboardView';
import { FlightManagementView } from './components/flights/FlightManagementView';
import { FlightDetailView } from './components/flights/FlightDetailView';
import { TurnaroundExecutionView } from './components/turnaround/TurnaroundExecutionView';
import { GroundOpsView } from './components/ground-ops/GroundOpsView';
import { GroundTeamsView } from './components/teams/GroundTeamsView';
import { DelayManagementView } from './components/delays/DelayManagementView';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { ReportsView } from './components/reports/ReportsView';
import { NotificationsView } from './components/notifications/NotificationsView';
import { SettingsView } from './components/settings/SettingsView';

const AppContent: React.FC = () => {
  const { permissions } = useRole();
  const { toast, dismissToast } = useTurnaround();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedFlightId, setSelectedFlightId] = useState<string | null>(null);
  const [selectedTurnaroundId, setSelectedTurnaroundId] = useState<string | null>(null);
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Redirect to dashboard if role changes to one without access to the current tab
  useEffect(() => {
    if (
      (activeTab === 'analytics' && !permissions.canViewAnalytics) ||
      (activeTab === 'reports' && !permissions.canGenerateReports) ||
      (activeTab === 'settings' && !permissions.canManageSettings) ||
      (activeTab === 'delays' && !permissions.canLogDelays)
    ) {
      setActiveTab('dashboard');
    }
  }, [activeTab, permissions]);

  const handleNavigateToTurnaround = (turnaroundId: string) => {
    setSelectedTurnaroundId(turnaroundId);
    setActiveTab('turnarounds');
  };

  const handleNavigateToFlight = (flightId: string) => {
    setSelectedFlightId(flightId);
    setActiveTab('flight-detail');
  };

  const renderActiveModule = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            onNavigateToTurnaround={handleNavigateToTurnaround}
            onNavigateToFlight={handleNavigateToFlight}
          />
        );
      case 'flights':
        return (
          <FlightManagementView
            onSelectFlight={handleNavigateToFlight}
            onNavigateToTurnaround={handleNavigateToTurnaround}
          />
        );
      case 'flight-detail':
        return (
          <FlightDetailView
            flightId={selectedFlightId || 'fl-1'}
            onBack={() => setActiveTab('flights')}
            onNavigateToTurnaround={handleNavigateToTurnaround}
          />
        );
      case 'turnarounds':
        return (
          <TurnaroundExecutionView
            turnaroundId={selectedTurnaroundId || undefined}
            onBack={() => setActiveTab('dashboard')}
          />
        );
      case 'ground-ops':
        return <GroundOpsView />;
      case 'teams':
        return <GroundTeamsView />;
      case 'delays':
        return permissions.canLogDelays ? (
          <DelayManagementView />
        ) : (
          <DashboardView
            onNavigateToTurnaround={handleNavigateToTurnaround}
            onNavigateToFlight={handleNavigateToFlight}
          />
        );
      case 'analytics':
        return permissions.canViewAnalytics ? (
          <AnalyticsView />
        ) : (
          <DashboardView
            onNavigateToTurnaround={handleNavigateToTurnaround}
            onNavigateToFlight={handleNavigateToFlight}
          />
        );
      case 'reports':
        return permissions.canGenerateReports ? (
          <ReportsView />
        ) : (
          <DashboardView
            onNavigateToTurnaround={handleNavigateToTurnaround}
            onNavigateToFlight={handleNavigateToFlight}
          />
        );
      case 'notifications':
        return <NotificationsView />;
      case 'settings':
        return permissions.canManageSettings ? (
          <SettingsView />
        ) : (
          <DashboardView
            onNavigateToTurnaround={handleNavigateToTurnaround}
            onNavigateToFlight={handleNavigateToFlight}
          />
        );
      default:
        return (
          <DashboardView
            onNavigateToTurnaround={handleNavigateToTurnaround}
            onNavigateToFlight={handleNavigateToFlight}
          />
        );
    }
  };

  return (
    <div className="flex h-screen text-slate-900 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header
          activeTab={activeTab}
          onOpenNotifications={() => setIsNotificationDrawerOpen(true)}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
        />
        <main key={activeTab} className="flex-1 animate-view-enter">{renderActiveModule()}</main>
      </div>

      {/* Notification Flyout Drawer */}
      <NotificationDrawer
        isOpen={isNotificationDrawerOpen}
        onClose={() => setIsNotificationDrawerOpen(false)}
      />

      {/* Global Action Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 no-print animate-view-enter">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-xs font-semibold ${
              toast.tone === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : toast.tone === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-slate-900 border-slate-800 text-white'
            }`}
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : toast.tone === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-sky-400 shrink-0" />
            )}
            <span>{toast.text}</span>
            <button
              onClick={dismissToast}
              className="ml-2 opacity-60 hover:opacity-100 transition-opacity"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <RoleProvider>
        <TurnaroundProvider>
          <AppContent />
        </TurnaroundProvider>
      </RoleProvider>
    </ErrorBoundary>
  );
}

export default App;
