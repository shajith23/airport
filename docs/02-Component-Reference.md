# 2. Component Reference Document

Every React component in `src/` is documented below with its source path, props, state, hooks, interactions, conditional rendering, and validation/error handling.

---

## 2.1 Root & Shell Components

### `App` & `AppContent`
- **File**: [src/App.tsx](file:///home/shan/Development/Client/airport/src/App.tsx)
- **Purpose**: Root provider composition, client-side tab routing, RBAC route guard, and global toast renderer.
- **State**:
  - `activeTab: string` (default `'dashboard'`)
  - `selectedFlightId: string | null` (default `null`, falls back to `'fl-1'` when rendering `FlightDetailView`)
  - `selectedTurnaroundId: string | null` (default `null`)
  - `isNotificationDrawerOpen: boolean` (default `false`)
- **Hooks & Conditional Logic**:
  - `useEffect` watches `[activeTab, permissions]`: redirects `activeTab` to `'dashboard'` if role lacks permission for `'analytics'`, `'reports'`, `'settings'`, or `'delays'`.
  - `renderActiveModule()` switches on `activeTab` across 11 views, guarding `'delays'`, `'analytics'`, `'reports'`, `'settings'` with `permissions.*` checks.
  - Conditionally renders `<NotificationDrawer />` and the bottom-right global `toast` banner (`toast !== null`).

### `Sidebar`
- **File**: [src/components/layout/Sidebar.tsx](file:///home/shan/Development/Client/airport/src/components/layout/Sidebar.tsx)
- **Props**: `{ activeTab: string; setActiveTab: (tab: string) => void }`
- **State**: `collapsed: boolean` (default `false`)
- **Dependencies**: `useRole()` (`roleName`, `permissions`), `useTurnaround()` (`notifications`)
- **Behavior & Conditional Rendering**:
  - Computes `unreadCount = notifications.filter(n => !n.read).length`.
  - Filters 4 grouped sections (`Operations`, `Resources`, `Reporting`, `System`) by `item.allowed`. If a section has 0 allowed items, the section header is omitted.
  - Highlights `flights` item when `activeTab === 'flights' || activeTab === 'flight-detail'`.
  - When `collapsed === true`, width shrinks from `w-64` to `w-[72px]`, hiding text labels, section headers, and badge pills.

### `Header`
- **File**: [src/components/layout/Header.tsx](file:///home/shan/Development/Client/airport/src/components/layout/Header.tsx)
- **Props**: `{ activeTab: string; onOpenNotifications: () => void }`
- **State**: `confirmResetOpen: boolean` (default `false`)
- **Dependencies**: `useTurnaround()` (`isSimulating`, `simSpeed`, `simTime`, `toggleSimulating`, `setSimSpeed`, `resetSimulationData`, `notifications`), `useRole()` (`role`, `setRole`)
- **Behavior**: Displays active view title, live UTC clock (`simTime.toISOString().substring(11, 19) UTC`), simulation Play/Pause, `1x`/`5x`/`10x` speed buttons, Reset button (opens `ConfirmModal`), Role `<select>`, and Bell button with `unreadCount` badge (`unreadCount > 0`).

### `NotificationDrawer`
- **File**: [src/components/layout/NotificationDrawer.tsx](file:///home/shan/Development/Client/airport/src/components/layout/NotificationDrawer.tsx)
- **Props**: `{ isOpen: boolean; onClose: () => void }`
- **State**: `confirmClearOpen: boolean` (default `false`)
- **Conditional Rendering**: Returns `null` when `!isOpen`. Shows empty state (`"No active operational alerts."`) when `notifications.length === 0`. Opens `ConfirmModal` before calling `clearAllNotifications()`.

---

## 2.2 Common / Shared Components

### `ErrorBoundary`
- **File**: [src/components/common/ErrorBoundary.tsx](file:///home/shan/Development/Client/airport/src/components/common/ErrorBoundary.tsx)
- **Type**: React Class Component (`React.Component<{ children: React.ReactNode }, ErrorBoundaryState>`)
- **State**: `{ hasError: boolean; message: string }`
- **Behavior**: `getDerivedStateFromError(error)` sets `hasError: true`. When triggered, renders a fallback card with a **Reload Application** button (`window.location.reload()`).

### `ConfirmModal`
- **File**: [src/components/common/ConfirmModal.tsx](file:///home/shan/Development/Client/airport/src/components/common/ConfirmModal.tsx)
- **Props**: `{ isOpen, title, message, confirmLabel = 'Confirm', variant = 'danger', onConfirm, onCancel }`
- **Behavior**: Returns `null` if `!isOpen`. Clicking backdrop or `Cancel` or `×` calls `onCancel()`. Clicking confirm calls `onConfirm()` followed by `onCancel()`.

### `AirlineBadge`
- **File**: [src/components/common/AirlineBadge.tsx](file:///home/shan/Development/Client/airport/src/components/common/AirlineBadge.tsx)
- **Props**: `{ airline?: Airline }`
- **Behavior**: Renders a `28×28px` monospace badge with `airline?.code || 'BA'` and `airline?.color || '#2563eb'` tinted background/border.

### `StatusBadge`
- **File**: [src/components/common/StatusBadge.tsx](file:///home/shan/Development/Client/airport/src/components/common/StatusBadge.tsx)
- **Props**: `{ status: TurnaroundRiskStatus | FlightStatus | TaskStatus | string; size?: 'sm' | 'md' | 'lg' }`
- **Behavior**: Maps uppercase `status` to emerald (`ON_TRACK`, `COMPLETED`, `DEPARTED`, `AVAILABLE`), amber (`AT_RISK`, `BOARDING`, `IN_PROGRESS`, `BUSY`), rose (`DELAYED`, `BLOCKED`, `CRITICAL`), blue (`IN_TURNAROUND`), or slate (`NOT_STARTED`, `ARRIVED`, `VACANT`, default). Replaces underscores with spaces and lowercases text with CSS `capitalize`.

### `CountdownTimer`
- **File**: [src/components/common/CountdownTimer.tsx](file:///home/shan/Development/Client/airport/src/components/common/CountdownTimer.tsx)
- **Props**: `{ turnaround: Turnaround; compact?: boolean }`
- **Behavior**: Computes `targetSeconds`, `elapsedSeconds`, `isOverrun`, `overrunMins`, and `progressPct` (`0–100`).
  - `compact={true}`: Renders inline MM:SS / target + 1px progress bar (used in Dashboard table).
  - `compact={false}`: Renders 3-card telemetry grid (`Target`, `Elapsed`, `Consumed`) + status label + progress bar.

### `KpiCard`
- **File**: [src/components/common/KpiCard.tsx](file:///home/shan/Development/Client/airport/src/components/common/KpiCard.tsx)
- **Props**: `{ title, value, subtext?, icon: LucideIcon, trend?, accentColor? }`
- **Note**: Exported and styled in `src/components/common/KpiCard.tsx`, though `DashboardView` currently uses an inline 4-column Bento KPI grid rather than `<KpiCard />`.

---

## 2.3 Feature View Components

### `DashboardView`
- **File**: [src/components/dashboard/DashboardView.tsx](file:///home/shan/Development/Client/airport/src/components/dashboard/DashboardView.tsx)
- **Props**: `{ onNavigateToTurnaround: (id: string) => void; onNavigateToFlight: (id: string) => void }`
- **State**: `riskFilter: 'ALL' | 'ACTIVE' | 'RISK' | 'COMPLETED'`, `searchQuery: string`, `gateConfirm: { id, number, status } | null`
- **Sections**: Command Header (Weather & ATC `<select>`s), 4 Bento KPI cards, Terminal Gate Occupancy (8 bays + `T1`/`T2`/`T3` chips), Priority Watchlist (`AT_RISK`/`DELAYED` + 2 recent alerts), Active Turnaround Board (searchable/filterable table), Ground Disciplines list, Delay Attribution Recharts `BarChart`, and `ConfirmModal` for gate maintenance toggle.

### `FlightManagementView`
- **File**: [src/components/flights/FlightManagementView.tsx](file:///home/shan/Development/Client/airport/src/components/flights/FlightManagementView.tsx)
- **Props**: `{ onSelectFlight, onNavigateToTurnaround }`
- **State**: `searchQuery`, `statusFilter`, `isNewModalOpen`, plus 7 form states (`flightNumber`, `airlineId`, `aircraftId`, `gateId`, `origin`, `destination`, `targetMins`).
- **Behavior**: Filters flights by search text and status (`ALL`, `IN_TURNAROUND`, `BOARDING`, `DEPARTED`). Disables **Schedule Flight** button when `vacantGates.length === 0`.

### `FlightDetailView`
- **File**: [src/components/flights/FlightDetailView.tsx](file:///home/shan/Development/Client/airport/src/components/flights/FlightDetailView.tsx)
- **Props**: `{ flightId, onBack, onNavigateToTurnaround }`
- **Behavior**: Renders flight header, gate/target summary, 5-card specs grid (including computed `bookedPax`, `boardedPax`, `checkedBags`), `<CountdownTimer />`, and task status matrix. Renders `"Flight not found."` fallback if `flightId` is invalid.

### `TurnaroundExecutionView`
- **File**: [src/components/turnaround/TurnaroundExecutionView.tsx](file:///home/shan/Development/Client/airport/src/components/turnaround/TurnaroundExecutionView.tsx)
- **Props**: `{ turnaroundId?, onBack }`
- **State**: `activeTaId`, `gateNotice`, `selectedTaskForDelay`
- **Behavior**: Provides flight switcher pills, **Simulate +12m Delay** button (hidden when `turnaround.status === 'COMPLETED'`), **Move Gate...** `<select>` (hidden when `DEPARTED` or no vacant gates), 4-card Predictive Forecast strip (`predictTurnaroundForecast`), `<CountdownTimer />`, `<TurnaroundTimeline />`, and `<DelayLogModal />`.

### `TurnaroundTimeline`
- **File**: [src/components/turnaround/TurnaroundTimeline.tsx](file:///home/shan/Development/Client/airport/src/components/turnaround/TurnaroundTimeline.tsx)
- **Props**: `{ tasks, targetDurationMinutes, onStartTask, onCompleteTask, onOpenDelayModal }`
- **State**: `viewMode: 'LIST' | 'GANTT'`, `statusFilter`
- **Behavior**: Computes Critical Path (`getCriticalPathTaskIds`) and Gantt start offsets. In `LIST` mode, locks `Start` button if `getUnmetPrerequisites(task, sortedTasks).length > 0`, and gates `Start`/`Complete` by `permissions.canStartCompleteTasks` and `Log Delay` by `permissions.canLogDelays`.

### `DelayLogModal`
- **File**: [src/components/turnaround/DelayLogModal.tsx](file:///home/shan/Development/Client/airport/src/components/turnaround/DelayLogModal.tsx)
- **Props**: `{ isOpen, onClose, flightNumber, taskName, onSaveDelay, flights?, turnarounds? }`
- **State**: `selectedFlightId`, `selectedTaskId`, `delayMinutes` (default `7`), `reason` (default `'Ground Staff Shortage'`), `remarks`
- **Behavior**: When `flights` and `turnarounds` are passed (from `DelayManagementView`), renders Target Flight and Affected Operation selectors; otherwise displays fixed flight/task info.

### `GroundOpsView`
- **File**: [src/components/ground-ops/GroundOpsView.tsx](file:///home/shan/Development/Client/airport/src/components/ground-ops/GroundOpsView.tsx)
- **State**: `crewMobileMode: boolean` (initialized to `role === 'STAFF'`)
- **Behavior**: Toggles between **Command Grid** (7 category cards: `Baggage`, `Cabin`, `Catering`, `Fuel`, `Technical`, `Passenger`, `Operations`) and **Crew Mobile** (touch-friendly queue of non-completed tasks).

### `GroundTeamsView`
- **File**: [src/components/teams/GroundTeamsView.tsx](file:///home/shan/Development/Client/airport/src/components/teams/GroundTeamsView.tsx)
- **Behavior**: Displays 6 team cards with staff count, shift, active/completed/delayed counts, utilization progress bar, and **Dispatch +2 Reserve Crew** button (rendered when `active_tasks_count > 0 || delayed_tasks_today > 0`).

### `DelayManagementView`
- **File**: [src/components/delays/DelayManagementView.tsx](file:///home/shan/Development/Client/airport/src/components/delays/DelayManagementView.tsx)
- **State**: `selectedCause: string` (default `'ALL'`), `isModalOpen: boolean`
- **Behavior**: Renders 3 summary metrics, 6 category filter pills, delay ledger table, and `<DelayLogModal />` with flight/task selectors.

### `AnalyticsView`
- **File**: [src/components/analytics/AnalyticsView.tsx](file:///home/shan/Development/Client/airport/src/components/analytics/AnalyticsView.tsx)
- **Behavior**: Renders 4 summary metrics and 3 Recharts charts: Weekly Average Turnaround Time Trend (`AreaChart`, Mon–Sat static + Today live KPI), Ground Team Task Completion & Delay Load (`BarChart`), and Live Airline Turnaround & Delay Comparison (`BarChart`).

### `ReportsView`
- **File**: [src/components/reports/ReportsView.tsx](file:///home/shan/Development/Client/airport/src/components/reports/ReportsView.tsx)
- **State**: `reportType: 'DAILY' | 'MONTHLY'`
- **Behavior**: Switches report heading between Daily and Monthly, exports **Ops CSV** and **Audit CSV** via `Blob` + `URL.createObjectURL`, prints via `window.print()`, and renders Flight Ledger, Team Utilization, and top 20 `auditLogs`.

### `NotificationsView`
- **File**: [src/components/notifications/NotificationsView.tsx](file:///home/shan/Development/Client/airport/src/components/notifications/NotificationsView.tsx)
- **State**: `confirmClearOpen: boolean`
- **Behavior**: Lists all notifications; clicking any marks it read; **Mark All Read** marks all read; **Clear All** opens `ConfirmModal`.

### `SettingsView`
- **File**: [src/components/settings/SettingsView.tsx](file:///home/shan/Development/Client/airport/src/components/settings/SettingsView.tsx)
- **State**: `newGateNum`, `newGateTerm`, `newReg`, `newAcType`, `newAcAirline`, `newAcCap`, `confirmResetOpen`
- **Behavior**: Engine Pause/Resume, `1x`/`5x`/`10x` speed, Reset Demo Data (`ConfirmModal`), read-only Airlines list, editable Terminal Gates list (`addGate`), and editable Aircraft Fleet list (`addAircraft`).
