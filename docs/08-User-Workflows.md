# 8. User Workflow & Execution Flow Document

Every end-to-end user workflow verified in the application is documented below. *(Note: Steps 6–9 of a traditional backend flow—API request, server processing, DB query, API response—are **Not Applicable** because all persistence is local in `TurnaroundContext` + `localStorage`.)*

---

## 8.1 Execute Turnaround Task & Complete Flight Lifecycle
1. **Entry**: Dashboard (`Overview`) or `Flights` → click `Execute` / `Timeline` on a flight (e.g., `AI-452`).
2. **UI**: `AppContent.handleNavigateToTurnaround(taId)` sets `selectedTurnaroundId` and switches `activeTab` to `'turnarounds'` (`TurnaroundExecutionView`).
3. **Validation**: `TurnaroundTimeline` checks `permissions.canStartCompleteTasks` and `getUnmetPrerequisites(task, sortedTasks)`. If prerequisites are incomplete, `Start` is disabled.
4. **Action (`Start`)**: `startTask(turnaround.id, task.id)` sets task `status = 'IN_PROGRESS'`, `start_time = now`, updates `flight.status = 'BOARDING'` if `task_type === 'BOARDING'`, shows toast, emits `INFO` notification, and appends `TASK_STARTED` audit log.
5. **Action (`Complete`)**: `completeTask(turnaround.id, task.id)` sets `status = 'COMPLETED'`, `end_time = now`. If all tasks are `'COMPLETED'`, marks turnaround `'COMPLETED'`, sets `flight.status = 'DEPARTED'`, `flight.actual_departure = now`, frees gate (`'VACANT'`), and persists to `localStorage`.

```mermaid
sequenceDiagram
    participant U as Operator
    participant TL as TurnaroundTimeline
    participant TC as TurnaroundContext
    participant LS as localStorage

    U->>TL: Click "Start" on Task
    TL->>TC: startTask(taId, taskId)
    TC->>TC: getUnmetPrerequisites()
    alt Unmet Prerequisites
        TC-->>U: Warning Toast + Notification
    else Prerequisites Met
        TC->>TC: Set IN_PROGRESS + TASK_STARTED Audit
        TC->>LS: Persist state
    end
    U->>TL: Click "Complete"
    TL->>TC: completeTask(taId, taskId)
    TC->>TC: If all done -> Flight DEPARTED + Gate VACANT
    TC->>LS: Persist state
```

---

## 8.2 Log Delay or Simulate Disruption
1. **Entry**: `TurnaroundExecutionView` (`Log Delay` on a task or `Simulate +12m Delay`) OR `DelayManagementView` (`Record Ground Delay`).
2. **Input**: Delay duration (`1–180` mins), `DelayReasonCategory`, remarks (plus Flight & Task selection when opened from `DelayManagementView`).
3. **Execution**: `logDelay()` prepends a `DelayRecord`, sets task `status = 'DELAYED'`, adds `delay_minutes`, recalculates turnaround risk (`calculateTurnaroundRisk`), shifts `flight.estimated_departure` forward by `delayMinutes`, emits `WARNING` notification, shows warning toast, and appends `DELAY_LOGGED` or `DISRUPTION_SIM` audit entry.

---

## 8.3 Schedule New Flight Turnaround
1. **Entry**: `FlightManagementView` → click **Schedule Flight** (enabled only if `vacantGates.length > 0`).
2. **Input**: Flight Number, Airline, Origin, Destination, Aircraft, Vacant Gate, Target Preset (`35m` / `40m` / `65m`).
3. **Execution**: `addFlightAndTurnaround()` creates a new `Flight` (`IN_TURNAROUND`), builds 10 prerequisite-linked tasks via `buildStandardTurnaroundTasks()`, marks the chosen gate `'OCCUPIED'`, logs `FLIGHT_CREATED` audit entry, and persists to `localStorage`.

---

## 8.4 Reassign Gate & Toggle Gate Maintenance
- **Reassign Gate**: In `TurnaroundExecutionView`, selecting a gate from `Move Gate...` calls `reassignGate(flight.id, newGateId)`. It verifies the target gate is not `'MAINTENANCE'` and not occupied by another non-departed flight, swaps `'VACANT'`/`'OCCUPIED'` statuses, logs `GATE_REASSIGNED`, and shows a toast.
- **Toggle Maintenance**: On `DashboardView`, clicking a `VACANT` or `MAINTENANCE` gate opens `ConfirmModal`; confirming calls `toggleGateMaintenance(gateId)`.

---

## 8.5 Export Reports & Reset Data
- **Reports**: In `ReportsView`, **Ops CSV** (`handleExportCSV`) and **Audit CSV** (`handleExportAuditCSV`) download RFC-4180 CSV files and show success toasts; **Print Report** calls `window.print()`.
- **Destructive Actions**: Clicking Reset (`Header` / `SettingsView`) or Clear All (`NotificationDrawer` / `NotificationsView`) opens `ConfirmModal` before calling `resetSimulationData()` or `clearAllNotifications()`.
