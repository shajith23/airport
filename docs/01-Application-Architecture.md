# 1. Application Architecture Document (`BA AREO | Airport OCC`)

## 1.1 System Overview
**BA AREO** (`package.json` name: `airport`) is a client-side Single-Page Application (SPA) simulating an **Airport Operations Control Center (OCC)** for aircraft turnaround management, ground handling dispatch, delay root-cause attribution, and operational KPI reporting.

- **Architecture Pattern**: Client-only React SPA with Context-based state management (`RoleProvider` → `TurnaroundProvider`) and browser `localStorage` persistence (`aero_turnaround_state_v2`).
- **Backend / Database**: **None implemented**. All operational data is seeded from `src/utils/seedData.ts` and persisted locally in `localStorage`.

---

## 1.2 Technology Stack & Dependencies
Source: [package.json](file:///home/shan/Development/Client/airport/package.json), [vite.config.ts](file:///home/shan/Development/Client/airport/vite.config.ts), [.oxlintrc.json](file:///home/shan/Development/Client/airport/.oxlintrc.json)

| Layer | Technology / Package | Version | Purpose |
| :--- | :--- | :--- | :--- |
| UI Library | `react`, `react-dom` | `^19.2.8` | Component rendering, Hooks, `StrictMode` |
| Language | `typescript` | `~6.0.2` | Static typing across domain models & UI |
| Bundler | `vite`, `@vitejs/plugin-react` | `^8.2.0`, `^6.0.4` | Dev server (HMR) and production build |
| Styling | `tailwindcss`, `@tailwindcss/vite` | `^4.3.3` | Tailwind CSS v4 utility classes & `@theme` tokens |
| Class Helpers | `clsx`, `tailwind-merge` | `^2.1.1`, `^3.6.0` | Installed in `package.json` (not directly imported in `src/`) |
| Charts | `recharts` | `^3.10.1` | `BarChart`, `AreaChart`, `ResponsiveContainer` |
| Icons | `lucide-react` | `^1.30.0` | Vector SVG iconography across all modules |
| Linter | `oxlint` | `^1.75.0` | React/TypeScript/Oxc lint rules |
| Typography | Google Fonts (`Fira Sans`, `Fira Code`) | — | Loaded in `index.html` |

---

## 1.3 High-Level Architecture Diagram

```mermaid
flowchart TD
    Main["src/main.tsx (StrictMode)"] --> EB["ErrorBoundary"]
    EB --> RP["RoleProvider (RoleContext.tsx)"]
    RP --> TP["TurnaroundProvider (TurnaroundContext.tsx)"]
    TP --> AC["AppContent (App.tsx)"]

    SD["seedData.ts"] --> TP
    SIM["simulation.ts"] --> TP
    KPI["kpiCalculations.ts"] --> TP
    LS[("localStorage: aero_turnaround_state_v2")] <--> TP

    AC --> SB["Sidebar.tsx"]
    AC --> HD["Header.tsx"]
    AC --> ND["NotificationDrawer.tsx"]
    AC --> TOAST["Global Toast Banner"]
    AC --> VIEWS["11 Feature Views"]
```

---

## 1.4 Directory & Module Relationships
- **Entry & Shell**:
  - `index.html`: Page title (`BA AREO | Airport OCC`), favicon (`/ba-areo-logo.jpg`), Google Fonts (`Fira Sans`, `Fira Code`).
  - `src/main.tsx`: Mounts `<App />` inside React `<StrictMode>`.
  - `src/App.tsx`: Wraps `<AppContent />` in `<ErrorBoundary>`, `<RoleProvider>`, and `<TurnaroundProvider>`; manages `activeTab`, `selectedFlightId`, `selectedTurnaroundId`, and `isNotificationDrawerOpen`.
- **State & Contexts**:
  - `src/context/RoleContext.tsx`: Holds `role` (`UserRole`), `roleName`, and derived `permissions` flags.
  - `src/context/TurnaroundContext.tsx`: Holds all domain entities, simulation clock/loop, SLA escalation monitor, toast state, audit log, and mutation actions.
- **Domain & Utilities**:
  - `src/types/index.ts`: All TypeScript interfaces and union types.
  - `src/utils/seedData.ts`: Initial airlines (5), aircraft (8), gates (8), ground teams (6), flights & turnarounds (8), delays (3), notifications (3), and `buildStandardTurnaroundTasks()`.
  - `src/utils/simulation.ts`: Duration formatting, risk classification, progress %, prerequisite checks, Critical Path DAG solver, and ETD forecasting.
  - `src/utils/kpiCalculations.ts`: Computes 8 `SystemKPIs`.
- **UI Components (`src/components/`)**:
  - `common/`: `AirlineBadge`, `ConfirmModal`, `CountdownTimer`, `ErrorBoundary`, `KpiCard`, `StatusBadge`.
  - `layout/`: `Sidebar`, `Header`, `NotificationDrawer`.
  - Feature modules: `dashboard/`, `flights/`, `turnaround/`, `ground-ops/`, `teams/`, `delays/`, `analytics/`, `reports/`, `notifications/`, `settings/`.
