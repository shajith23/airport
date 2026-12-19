# 5. Business Logic & Eligibility Document

All operational rules, eligibility checks, formulas, and conditional logic verified in the source code are documented below.

---

## 5.1 Role-Based Access Control (RBAC) Matrix
Source: [src/context/RoleContext.tsx](file:///home/shan/Development/Client/airport/src/context/RoleContext.tsx#L29-L35)

| Permission Flag | `MANAGER` | `STAFF` | `COORDINATOR` | `ADMIN` | Enforced Where |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `canStartCompleteTasks` | Yes | Yes | **No** | Yes | `TurnaroundTimeline.tsx`, `GroundOpsView.tsx` |
| `canLogDelays` | Yes | Yes | Yes | Yes | `Sidebar.tsx`, `App.tsx`, `TurnaroundTimeline.tsx` |
| `canViewAnalytics` | Yes | **No** | Yes | Yes | `Sidebar.tsx`, `App.tsx` |
| `canGenerateReports` | Yes | **No** | Yes | Yes | `Sidebar.tsx`, `App.tsx` |
| `canManageSettings` | **No** | **No** | **No** | Yes | `Sidebar.tsx`, `App.tsx` |

- **Automatic Redirect**: In `App.tsx` (`useEffect`), if the user switches to a role lacking permission for the active tab (`analytics`, `reports`, `settings`, or `delays`), `activeTab` immediately resets to `'dashboard'`.
- **Crew Mobile Default**: In `GroundOpsView.tsx`, `crewMobileMode` initializes to `true` when `role === 'STAFF'`, and `false` otherwise.

---

## 5.2 Turnaround Risk Classification Rules
Source: `calculateTurnaroundRisk(turnaround)` in [src/utils/simulation.ts](file:///home/shan/Development/Client/airport/src/utils/simulation.ts#L9-L27)

1. If `turnaround.status === 'COMPLETED'` → returns `'COMPLETED'`.
2. Let `totalDelayMinutes = sum(task.delay_minutes)`, `hasDelayedTasks = any(task.status === 'DELAYED')`, `elapsedMins = turnaround.actual_duration_minutes`, `targetMins = turnaround.target_duration_minutes`.
3. If `elapsedMins > targetMins || totalDelayMinutes > 10` → returns `'DELAYED'`.
4. Else if `hasDelayedTasks || elapsedMins >= targetMins - 5 || totalDelayMinutes > 0` → returns `'AT_RISK'`.
5. Otherwise → returns `'ON_TRACK'`.

---

## 5.3 DAG Prerequisite & Critical Path Rules
Source: [src/utils/simulation.ts](file:///home/shan/Development/Client/airport/src/utils/simulation.ts#L37-L87), [src/utils/seedData.ts](file:///home/shan/Development/Client/airport/src/utils/seedData.ts#L695-L833)

- **Prerequisite Enforcement**: `getUnmetPrerequisites(task, allTasks)` returns all tasks in `task.prerequisite_task_ids` whose `status !== 'COMPLETED'`.
  - In `TurnaroundTimeline.tsx`: `Start` button is disabled (`isBlockedByPrereq`) and displays `Waiting on: #...`.
  - In `TurnaroundContext.startTask`: If `unmet.length > 0`, execution aborts, shows a warning toast, and emits a `Prerequisite Required` notification.
- **Standard 10-Task Dependency Chain (`buildStandardTurnaroundTasks`)**:
  - `#1 DISEMBARK`, `#2 BAGGAGE_UNLOAD`, `#5 REFUELING`, `#6 TECH_INSPECT`: No prerequisites.
  - `#3 CABIN_CLEANING`, `#4 CATERING`: Require `#1`.
  - `#7 BAGGAGE_LOAD`: Requires `#2`.
  - `#8 BOARDING`: Requires `#3` and `#4`.
  - `#9 DOCUMENTATION`: Requires `#5`, `#6`, `#7`, and `#8`.
  - `#10 PUSHBACK`: Requires `#9`.
- **Critical Path (`getCriticalPathTaskIds`)**: Computes the longest dependency chain weighted by `expected_duration_minutes + delay_minutes` via memoized DFS and returns the `Set<string>` of critical task IDs.

---

## 5.4 Predictive ETD & Weather/ATC Impact
Source: `predictTurnaroundForecast(turnaround, flight, conditions)` in [src/utils/simulation.ts](file:///home/shan/Development/Client/airport/src/utils/simulation.ts#L97-L135)

- **Remaining Task Minutes**: Sum of `max(0, expected_duration_minutes - actual_duration_minutes) + delay_minutes` for all non-completed tasks.
- **Weather Buffer**: `0m` (`CLEAR`), `+4m` (`RAIN`), `+6m` (`FOG` or `CROSSWIND`).
- **ATC Buffer**: `0m` (`NORMAL`), `+8m` (`SLOT_RESTRICTED`), `+15m` (`GROUND_DELAY`).
- **Effective Remaining**: `round(remainingMins * 0.65) + (completed ? 0 : weatherBuffer + atcBuffer)`.
- **Predicted ETD**: `scheduled_departure + max(0, projectedTotalMins - target_duration_minutes)`.
- **On-Time Confidence %**: `100` if `COMPLETED`; otherwise `clamp(15, 99, 96 - predictedOverrunMins * 3 - delayCount * 8 - (weatherBuffer > 0 ? 5 : 0) - (atcBuffer > 0 ? 8 : 0))`.

---

## 5.5 Simulation Tick & SLA Escalation Rules
Source: [src/context/TurnaroundContext.tsx](file:///home/shan/Development/Client/airport/src/context/TurnaroundContext.tsx#L252-L324)

- Runs every `1000 ms` while `isSimulating === true`.
- Advances `simTime` by `1000 * simSpeed` ms (`1x`, `5x`, `10x`).
- Advances `actual_duration_minutes` on active turnarounds and `'IN_PROGRESS'` / `'DELAYED'` tasks by `(1 / 60) * simSpeed` minutes.
- Auto-flags any `'IN_PROGRESS'` task as `'DELAYED'` once `newActualMins > expected_duration_minutes`.
- **SLA Escalations** (fired once per turnaround via `slaSentRef`):
  - `pct >= 0.8 && pct < 1`: Emits `'WARNING'` notification (`SLA 80% Threshold`).
  - `pct >= 1`: Emits `'CRITICAL'` notification (`SLA Critical Overrun`) and logs `'SLA_ESCALATION'` audit entry.

---

## 5.6 Gate, Flight & Team Rules
- **Gate Reassignment (`reassignGate`)**: Blocked if target gate has `status === 'MAINTENANCE'` or another non-departed flight occupies `newGateId`.
- **Gate Maintenance Toggle (`toggleGateMaintenance`)**: No-op if `gate.status === 'OCCUPIED'`.
- **Turnaround Completion (`completeTask`)**: When all tasks in a turnaround reach `'COMPLETED'`, `turnaround.status` becomes `'COMPLETED'`, `turnaround.end_time` is set, `flight.status` becomes `'DEPARTED'`, `flight.actual_departure` is set, and the docked gate becomes `'VACANT'`.
- **KPI Formulas (`calculateSystemKPIs`)** in [src/utils/kpiCalculations.ts](file:///home/shan/Development/Client/airport/src/utils/kpiCalculations.ts):
  - `on_time_departure_pct`: `round(((turnarounds.length - delayedFlightsCount) / turnarounds.length) * 1000) / 10`.
  - `average_turnaround_time_mins`: Mean `actual_duration_minutes` of completed turnarounds (defaults to `42` if 0 completed).
  - `operations_efficiency_pct`: Clamped to `[60, 100]` using `0.5 * onTimeDeparturePct + 0.3 * taskSuccessRate + 0.2 * 92`.
