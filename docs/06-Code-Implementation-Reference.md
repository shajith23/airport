# 6. Code Implementation Reference

Complete inventory of source files, exported symbols, hooks, and key implementation excerpts.

---

## 6.1 Source File Inventory

| File Path | Key Exports / Symbols | Responsibility |
| :--- | :--- | :--- |
| [index.html](file:///home/shan/Development/Client/airport/index.html) | — | Loads `Fira Sans` / `Fira Code`, sets `<title>BA AREO | Airport OCC</title>` and `/ba-areo-logo.jpg` |
| [src/index.css](file:///home/shan/Development/Client/airport/src/index.css) | `@theme`, `:root`, `.animate-view-enter`, `@media print` | Design tokens (`#1E3A8A`, `#3B82F6`, `#EA580C`, `#EFF6FF`), `:focus-visible`, reduced-motion |
| [src/main.tsx](file:///home/shan/Development/Client/airport/src/main.tsx) | `createRoot` | Mounts `<App />` inside `<StrictMode>` |
| [src/App.tsx](file:///home/shan/Development/Client/airport/src/App.tsx) | `App`, `AppContent` | Providers, tab routing, RBAC redirect, global toast UI |
| [src/types/index.ts](file:///home/shan/Development/Client/airport/src/types/index.ts) | `UserRole`, `Flight`, `Turnaround`, `TurnaroundTask`, `GroundTeam`, `DelayRecord`, `AuditLogEntry`, `AirportConditions`, `SystemKPIs` | Strict TypeScript domain contracts |
| [src/context/RoleContext.tsx](file:///home/shan/Development/Client/airport/src/context/RoleContext.tsx) | `RoleProvider`, `useRole` | Active role state & derived `permissions` |
| [src/context/TurnaroundContext.tsx](file:///home/shan/Development/Client/airport/src/context/TurnaroundContext.tsx) | `TurnaroundProvider`, `useTurnaround`, `NewFlightInput`, `ToastMessage` | State, `localStorage` sync, simulation tick loop, SLA monitor, all operational mutations |
| [src/utils/seedData.ts](file:///home/shan/Development/Client/airport/src/utils/seedData.ts) | `INITIAL_AIRLINES`, `INITIAL_AIRCRAFT`, `INITIAL_GATES`, `INITIAL_GROUND_TEAMS`, `createInitialFlightsAndTurnarounds`, `buildStandardTurnaroundTasks`, `INITIAL_DELAYS`, `INITIAL_NOTIFICATIONS` | Baseline airport data & 10-stage task factory |
| [src/utils/simulation.ts](file:///home/shan/Development/Client/airport/src/utils/simulation.ts) | `formatDurationMMSS`, `calculateTurnaroundRisk`, `calculateProgressPercentage`, `getUnmetPrerequisites`, `getCriticalPathTaskIds`, `predictTurnaroundForecast` | Risk scoring, DAG prerequisites, Critical Path, ETD forecast |
| [src/utils/kpiCalculations.ts](file:///home/shan/Development/Client/airport/src/utils/kpiCalculations.ts) | `calculateSystemKPIs` | Computes 8 `SystemKPIs` |
| `src/components/common/*` | `AirlineBadge`, `ConfirmModal`, `CountdownTimer`, `ErrorBoundary`, `KpiCard`, `StatusBadge` | Reusable UI primitives |
| `src/components/layout/*` | `Sidebar`, `Header`, `NotificationDrawer` | App shell navigation, simulation bar, alert drawer |
| `src/components/*` views | 11 view components | OCC screens for Dashboard, Flights, Turnarounds, Ground Dispatch, Teams, Delays, Analytics, Reports, Alerts, Settings |

---

## 6.2 Key Implementation Excerpts

### A. Real-Time Tick & SLA Escalation ([src/context/TurnaroundContext.tsx](file:///home/shan/Development/Client/airport/src/context/TurnaroundContext.tsx#L252-L324))
```ts
const interval = setInterval(() => {
  setSimTime((prev) => new Date(prev.getTime() + 1000 * simSpeed));
  setTurnarounds((prevTurnarounds) =>
    prevTurnarounds.map((ta) => {
      if (ta.status === 'COMPLETED') return ta;
      // Advances IN_PROGRESS / DELAYED tasks by (1 / 60) * simSpeed mins
      // Flags overrun tasks as DELAYED and triggers 80% / 100% SLA alerts once via slaSentRef
    })
  );
}, 1000);
```

### B. Critical Path DAG Solver ([src/utils/simulation.ts](file:///home/shan/Development/Client/airport/src/utils/simulation.ts#L45-L87))
```ts
export function getCriticalPathTaskIds(tasks: TurnaroundTask[]): Set<string> {
  if (tasks.length === 0) return new Set();
  const memo = new Map<string, { weight: number; path: string[] }>();
  // Memoized DFS over prerequisite_task_ids weighted by expected_duration_minutes + delay_minutes
}
```

### C. CSV Export with RFC-4180 Quoting ([src/components/reports/ReportsView.tsx](file:///home/shan/Development/Client/airport/src/components/reports/ReportsView.tsx#L13-L63))
```ts
const escapeCsv = (val: string | number) => {
  const str = String(val);
  return `"${str.replace(/"/g, '""')}"`;
};
// Uses new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' }) + URL.createObjectURL(blob)
```

---

## 6.3 Known Bugs, Inconsistencies & Technical Debt (Observed in Source)
1. **Unused `ErrorBoundary` Hover Class**: In [src/components/common/ErrorBoundary.tsx](file:///home/shan/Development/Client/airport/src/components/common/ErrorBoundary.tsx#L32), the reload button has `hover:bg-[#EFF6FF]0` (an invalid Tailwind class artifact with a trailing `0` from an earlier color replacement).
2. **Unused `KpiCard` Component**: [src/components/common/KpiCard.tsx](file:///home/shan/Development/Client/airport/src/components/common/KpiCard.tsx) is defined and exported, but `DashboardView` renders custom inline Bento KPI cards instead.
3. **Historical Delay Seed References**: `INITIAL_DELAYS` in [src/utils/seedData.ts](file:///home/shan/Development/Client/airport/src/utils/seedData.ts#L636-L662) includes `del-2` (`fl-9`, `AI-805`) and `del-3` (`fl-10`, `SG-214`), which do not exist in `flights` (`fl-1`–`fl-8`).
4. **Static Historical Trend**: `trendData` Mon–Sat in [src/components/analytics/AnalyticsView.tsx](file:///home/shan/Development/Client/airport/src/components/analytics/AnalyticsView.tsx#L21-L28) uses static baseline values while `Sun (Today)` uses live `kpis`.
5. **In-Memory Only Slices**: `conditions`, `teamBoosts`, `simSpeed`, `isSimulating`, and `role` are not persisted in `localStorage` and reset on page reload.
6. **Unused `User` Interface & `prerequisite_task_ids` on `ta-2`–`ta-8`**: `User` in [src/types/index.ts](file:///home/shan/Development/Client/airport/src/types/index.ts#L35-L42) is unused; only `ta-1` and newly scheduled flights (`buildStandardTurnaroundTasks`) populate `prerequisite_task_ids`.
7. **Broken `node_modules/.bin` Relative Symlinks**: Running `npm run lint` / `npm run build` directly fails in this workspace's `node_modules/.bin/` copy; invoking `node ./node_modules/typescript/bin/tsc -b && node ./node_modules/vite/bin/vite.js build` directly succeeds.
