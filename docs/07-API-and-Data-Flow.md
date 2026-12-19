# 7. API & Data Flow Document

## 7.1 Backend & API Integration Status
- **Backend API Endpoints**: **Not Identified / Not Implemented**. There is no `fetch()`, `axios`, WebSocket, GraphQL, or REST API client anywhere in `src/`.
- **Database**: **Not Implemented**. No SQL/NoSQL database or ORM exists in the workspace.
- **External Network Requests**: Only Google Fonts CSS (`fonts.googleapis.com`) in `index.html`.

---

## 7.2 Actual Client-Side Data Flow & Persistence
All data flows through React Contexts and browser `localStorage`:

1. **Initialization (`loadInitialState()` in `TurnaroundContext.tsx`)**:
   - Reads `localStorage.getItem('aero_turnaround_state_v2')`.
   - If valid JSON arrays exist for `flights`, `turnarounds`, `delays`, `notifications` (plus optional `gates`, `aircraft`, `auditLogs`), hydrates React state from storage.
   - Otherwise calls `createInitialFlightsAndTurnarounds()` and loads `INITIAL_DELAYS`, `INITIAL_NOTIFICATIONS`, `INITIAL_GATES`, `INITIAL_AIRCRAFT`.
2. **State Mutations & Synchronization**:
   - Every user action (`startTask`, `completeTask`, `logDelay`, `addFlightAndTurnaround`, `reassignGate`, `toggleGateMaintenance`, `addGate`, `addAircraft`, `dispatchReserveCrew`) updates React state in `TurnaroundProvider`.
   - A `useEffect` hook serializes `{ flights, turnarounds, delays, notifications, gates, aircraft, auditLogs }` into `localStorage` on every change.
   - Derived values (`groundTeams` via `useMemo`, `kpis` via `calculateSystemKPIs`) recompute synchronously and propagate to all subscribed views.
3. **Browser File Exports (`ReportsView.tsx`)**:
   - `handleExportCSV()` and `handleExportAuditCSV()` generate in-memory CSV strings, wrap them in `new Blob(..., { type: 'text/csv;charset=utf-8;' })`, trigger a temporary `<a download>` click, and revoke the object URL.
   - `handlePrint()` invokes `window.print()` using `@media print` rules in `src/index.css`.

```mermaid
flowchart LR
    UI["11 OCC Views"] -->|Action Call| CTX["TurnaroundContext"]
    CTX -->|Recompute| SIM["simulation.ts & kpiCalculations.ts"]
    SIM --> CTX
    CTX -->|useEffect JSON.stringify| LS[("localStorage: aero_turnaround_state_v2")]
    CTX -->|Context Props| UI
    UI -->|Blob Download| CSV["Ops / Audit CSV Files"]
```
