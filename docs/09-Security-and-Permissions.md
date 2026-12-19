# 9. Security & Permission Document

## 9.1 Implemented Controls

### Client-Side RBAC (`src/context/RoleContext.tsx`)
- Defines 4 roles (`MANAGER`, `STAFF`, `COORDINATOR`, `ADMIN`) and 5 permission booleans:
  - `canStartCompleteTasks`: `MANAGER`, `STAFF`, `ADMIN`
  - `canLogDelays`: All 4 roles
  - `canViewAnalytics`: `MANAGER`, `COORDINATOR`, `ADMIN`
  - `canGenerateReports`: `MANAGER`, `COORDINATOR`, `ADMIN`
  - `canManageSettings`: `ADMIN` only
- **Navigation & View Enforcement**:
  - `Sidebar.tsx` hides unauthorized tabs.
  - `App.tsx` checks `permissions.*` in `renderActiveModule()` and redirects unauthorized active tabs back to `'dashboard'` via `useEffect`.
  - `TurnaroundTimeline.tsx` and `GroundOpsView.tsx` hide task execution buttons when `!permissions.canStartCompleteTasks`.

### Input & Output Handling
- **JSX XSS Protection**: All user-entered strings (`flight_number`, `origin`, `destination`, `remarks`, `gate_number`, `registration`) are rendered via React JSX text interpolation (auto-escaped; no `dangerouslySetInnerHTML` anywhere in `src/`).
- **CSV Injection / Quoting**: `ReportsView.tsx` wraps CSV fields in double quotes with `"` escaped as `""` (`escapeCsv`), though formula-prefix sanitization (`=`, `+`, `-`, `@`) is **Not Implemented**.

---

## 9.2 Missing / Unverified Controls (Client-Side Prototype Limitations)
1. **No Authentication**: There is no login flow, password/SSO verification, session token, or JWT. The `User` interface in `src/types/index.ts` is unused.
2. **Client-Side Role Switching**: Any user can freely switch roles via `#header-role-select` in `Header.tsx`, bypassing RBAC restrictions immediately.
3. **Header Reset Action Not Gated by `canManageSettings`**: While `SettingsView` is restricted to `ADMIN`, the `RotateCcw` reset button in `Header.tsx` is visible to all roles (protected only by `ConfirmModal`).
4. **No Server-Side Authorization or API Validation**: Because no backend exists, all business rules, audit logs, and state transitions can be modified by the user in browser DevTools or `localStorage` (`aero_turnaround_state_v2`).
5. **Audit Log Immutability**: `auditLogs` is append-only in React state (capped at 100 entries), except `resetSimulationData()` replaces it and `localStorage` can be edited locally.
6. **File Upload Security**: **Not Applicable** (no file upload inputs exist in the application).
