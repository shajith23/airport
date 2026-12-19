# 3. UI Elements & Icon Reference

Every interactive button, clickable card/row, and icon in the application is cataloged below directly from the JSX source.

---

## 3.1 Sidebar (`src/components/layout/Sidebar.tsx`)

| Element / Icon | Location | Handler / Action | Visibility / Condition |
| :--- | :--- | :--- | :--- |
| Brand Logo (`/ba-areo-logo.jpg`) | Sidebar top | Visual brand mark | Always visible |
| `PanelLeftClose` / `PanelLeftOpen` button | Sidebar top-right | `setCollapsed(c => !c)` | Always visible |
| Nav items (`LayoutDashboard`, `Plane`, `RotateCcw`, `Boxes`, `Users`, `AlertTriangle`, `BarChart3`, `FileSpreadsheet`, `Bell`, `Settings`) | Sidebar `<nav>` | `setActiveTab(item.id)` | `delays`: `canLogDelays`; `analytics`: `canViewAnalytics`; `reports`: `canGenerateReports`; `settings`: `canManageSettings`; others always visible |

---

## 3.2 Header & Notification Drawer (`Header.tsx`, `NotificationDrawer.tsx`)

| Element / Icon | Location | Handler / Action | Visibility / Condition |
| :--- | :--- | :--- | :--- |
| `Pause` / `Play` button (`Live` / `Paused`) | Header right | `toggleSimulating()` | Always visible |
| Speed buttons (`1x`, `5x`, `10x`) | Header right | `setSimSpeed(s)` | Always visible |
| `RotateCcw` button | Header right | `setConfirmResetOpen(true)` → `resetSimulationData()` | Always visible (opens `ConfirmModal`) |
| Role `<select>` (`ChevronDown`) | Header right | `setRole(e.target.value as UserRole)` | Hidden on `< sm` (`hidden sm:flex`) |
| `Bell` button + unread badge | Header right | `onOpenNotifications()` | Badge shown when `unreadCount > 0` |
| `Trash2` button (Drawer) | `NotificationDrawer` header | `notifications.length > 0 && setConfirmClearOpen(true)` | Visible when drawer open |
| `X` button (Drawer) | `NotificationDrawer` header | `onClose()` | Visible when drawer open |
| Notification item card | `NotificationDrawer` list | `markNotificationRead(n.id)` | Visible per notification |
| `CheckCheck` (`Mark All as Read`) | `NotificationDrawer` footer | `notifications.forEach(n => markNotificationRead(n.id))` | Always visible in drawer |

---

## 3.3 Dashboard (`src/components/dashboard/DashboardView.tsx`)

| Element / Icon | Location | Handler / Action | Visibility / Condition |
| :--- | :--- | :--- | :--- |
| Weather `<select>` (`CloudSun`) | Command Header | `setAirportConditions({ weather })` | Always visible |
| ATC `<select>` (`Radio`) | Command Header | `setAirportConditions({ atc_status })` | Always visible |
| Terminal Gate tile button | Terminal Gate Occupancy | Occupied → `onNavigateToTurnaround(activeTa.id)`; Vacant/Maint → `setGateConfirm(...)` | 8+ gates; Maintenance toggle opens `ConfirmModal` |
| Priority Watchlist row (`AlertCircle`, `ArrowRight`) | Priority Watchlist | `onNavigateToTurnaround(ta.id)` | Shown for each `AT_RISK` or `DELAYED` turnaround (max 3) |
| Search `<input>` (`Search`) | Active Turnaround Board | `setSearchQuery(e.target.value)` | Always visible |
| Risk Filter pills (`All`, `Active`, `At Risk`, `Done`) | Active Turnaround Board | `setRiskFilter(tab.id)` | Always visible |
| Flight number button (`AirlineBadge`) | Turnaround table col 1 | `onNavigateToFlight(flight.id)` | Per row |
| `Execute` button (`ArrowRight`) | Turnaround table col 9 | `onNavigateToTurnaround(ta.id)` | Per row |

---

## 3.4 Flights & Flight Detail (`FlightManagementView.tsx`, `FlightDetailView.tsx`)

| Element / Icon | Location | Handler / Action | Visibility / Condition |
| :--- | :--- | :--- | :--- |
| Search `<input>` (`Search`) | `FlightManagementView` header | `setSearchQuery` | Always visible |
| Status filter (`ALL`, `IN_TURNAROUND`, `BOARDING`, `DEPARTED`) | `FlightManagementView` header | `setStatusFilter(st)` | Always visible |
| `Plus` (`Schedule Flight`) | `FlightManagementView` header | Sets default vacant gate & `setIsNewModalOpen(true)` | Disabled when `vacantGates.length === 0` |
| Flight number link (`ArrowUpRight`) & `Details` button | Flight table | `onSelectFlight(f.id)` | Per row |
| `Timeline` button (`ArrowRight`) | Flight table | `onNavigateToTurnaround(turnaround.id)` | When `turnaround` exists |
| `X` / `Cancel` / `Create 10-Stage Turnaround` | Schedule Flight Modal | Close modal or `handleCreateFlight` | When `isNewModalOpen === true` |
| `ArrowLeft` (`Back to Flight Master`) | `FlightDetailView` | `onBack()` | Always visible |
| `Open Interactive Turnaround Engine` (`ArrowRight`) | `FlightDetailView` | `onNavigateToTurnaround(turnaround.id)` | When `turnaround` exists |

---

## 3.5 Turnaround Execution & Timeline (`TurnaroundExecutionView.tsx`, `TurnaroundTimeline.tsx`, `DelayLogModal.tsx`)

| Element / Icon | Location | Handler / Action | Visibility / Condition |
| :--- | :--- | :--- | :--- |
| `ArrowLeft` (`Back to Dashboard`) | `TurnaroundExecutionView` | `onBack()` | Always visible |
| Flight switcher pills (`Plane`) | `TurnaroundExecutionView` top | `setActiveTaId(ta.id)` | Per turnaround |
| `FlaskConical` (`Simulate +12m Delay`) | `TurnaroundExecutionView` top-right | `handleSimulateDisruption()` → `logDelay(..., true)` | Hidden when `turnaround.status === 'COMPLETED'` |
| `Move Gate...` `<select>` | `TurnaroundExecutionView` gate box | `handleGateChange(e.target.value)` → `reassignGate` | Shown when `flight.status !== 'DEPARTED' && vacantGates.length > 0` |
| `List` (`Sequence`) / `GanttChart` (`Gantt Chart`) | `TurnaroundTimeline` header | `setViewMode('LIST' | 'GANTT')` | Always visible |
| Status filter (`All`, `Active`, `Pending`, `Delayed`, `Done`) | `TurnaroundTimeline` header | `setStatusFilter(f.id)` | Shown only when `viewMode === 'LIST'` |
| `Play` / `Lock` (`Start`) | Task card | `onStartTask(task.id)` | `permissions.canStartCompleteTasks && !isCompleted && !isInProgress && !isDelayed`; disabled if `isBlockedByPrereq` |
| `Check` (`Complete`) | Task card | `onCompleteTask(task.id)` | `permissions.canStartCompleteTasks && (isInProgress || isDelayed)` |
| `AlertTriangle` (`Log Delay`) | Task card | `onOpenDelayModal(task.id, task.task_name)` | `permissions.canLogDelays && !isCompleted` |
| `X` / `Cancel` / `Record Delay` | `DelayLogModal` | `onClose` or `handleSubmit` | When `isOpen === true` |

---

## 3.6 Ground Dispatch, Teams, Delays, Reports, Alerts & Settings

| Element / Icon | Location | Handler / Action | Visibility / Condition |
| :--- | :--- | :--- | :--- |
| `LayoutGrid` (`Command Grid`) / `Smartphone` (`Crew Mobile`) | `GroundOpsView` header | `setCrewMobileMode(false | true)` | Always visible (defaults `true` for `STAFF`) |
| `Play` (`Start` / `Tap to Start Task`) | `GroundOpsView` task card | `startTask(t.turnaroundId, t.id)` | `permissions.canStartCompleteTasks && t.status === 'NOT_STARTED'` |
| `Check` (`Complete` / `Tap to Mark Complete`) | `GroundOpsView` task card | `completeTask(t.turnaroundId, t.id)` | `permissions.canStartCompleteTasks && t.status !== 'COMPLETED' && t.status !== 'NOT_STARTED'` |
| `UserPlus` (`Dispatch +2 Reserve Crew`) | `GroundTeamsView` team card | `dispatchReserveCrew(team.id)` | `team.active_tasks_count > 0 || team.delayed_tasks_today > 0` |
| `Plus` (`Record Ground Delay`) | `DelayManagementView` header | `setIsModalOpen(true)` | View gated by `canLogDelays` |
| Category filter pills (`ALL` + 5 categories) | `DelayManagementView` filter bar | `setSelectedCause(cat)` | Always visible |
| `Daily Operations Report` / `Monthly Digest` | `ReportsView` header | `setReportType('DAILY' | 'MONTHLY')` | View gated by `canGenerateReports` |
| `Download` (`Ops CSV`) / `Download` (`Audit CSV`) | `ReportsView` header | `handleExportCSV()` / `handleExportAuditCSV()` | Hidden in print (`no-print`) |
| `Printer` (`Print Report`) | `ReportsView` header | `window.print()` | Hidden in print (`no-print`) |
| `CheckCheck` (`Mark All Read`) / `Trash2` (`Clear All`) | `NotificationsView` header | Mark all read / `setConfirmClearOpen(true)` | Always visible |
| `Pause Engine` / `Resume Engine`, `1x`/`5x`/`10x`, `Reset Demo Data` | `SettingsView` | `toggleSimulating`, `setSimSpeed`, `setConfirmResetOpen(true)` | View gated by `canManageSettings` (`ADMIN` only) |
| `Plus` (`Add Terminal Gate`) / `Plus` (`Add Aircraft to Fleet`) | `SettingsView` master data | `handleAddGate` / `handleAddAircraft` | View gated by `canManageSettings` |
| Global Toast `X` button | `App.tsx` bottom-right | `dismissToast()` | Shown when `toast !== null` |
