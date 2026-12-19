# 4. Input Field & Validation Reference

All `<input>`, `<select>`, and `<textarea>` controls across the codebase are listed below. **Backend / API Status**: No backend API or database exists; all inputs update React state in `RoleContext` or `TurnaroundContext` (and persist to `localStorage` key `aero_turnaround_state_v2`).

---

## 4.1 Header & Dashboard Controls

| Field / ID | Label / `aria-label` | Type | Accepted Values / Options | Default | Required | Validation / Constraints | Storage Target |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `#header-role-select` | `Active User Role` | `<select>` | `'MANAGER'`, `'STAFF'`, `'COORDINATOR'`, `'ADMIN'` | `'MANAGER'` | Yes | Type-cast to `UserRole` | `RoleContext.role` (in-memory only) |
| `#dashboard-weather-select` | `Weather condition` | `<select>` | `'CLEAR'`, `'RAIN'`, `'FOG'`, `'CROSSWIND'` | `'CLEAR'` | Yes | Type-cast to `AirportConditions['weather']` | `TurnaroundContext.conditions.weather` (in-memory) |
| `#dashboard-atc-select` | `ATC status` | `<select>` | `'NORMAL'`, `'SLOT_RESTRICTED'`, `'GROUND_DELAY'` | `'NORMAL'` | Yes | Type-cast to `AirportConditions['atc_status']` | `TurnaroundContext.conditions.atc_status` (in-memory) |
| `#dashboard-flight-search` | `Search flight or route` | `<input type="text">` | Free text | `''` | No | Case-insensitive substring match against `flight_number`, `origin`, `destination` | `DashboardView.searchQuery` |

---

## 4.2 Flight Management & Schedule Modal (`FlightManagementView.tsx`)

| Field / ID | Label | Type | Accepted Values / Options | Default | Required | Validation / Constraints | Storage Target |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `#flights-search-input` | `Search flights by number, origin, or destination` | `<input type="text">` | Free text | `''` | No | Case-insensitive substring match | `FlightManagementView.searchQuery` |
| `#new-flight-number` | `Flight Number` | `<input type="text">` | Free text (normalized via `.toUpperCase()`) | `'AI-509'` | Yes (`required`) | HTML5 `required` | `Flight.flight_number` + `localStorage` |
| `#new-flight-airline` | `Airline` | `<select>` | `airlines` array (`air-1`..`air-5`) | `airlines[0]?.id` | Yes | Valid airline ID | `Flight.airline_id` + `localStorage` |
| `#new-flight-origin` | `Origin` | `<input type="text">` | Free text (e.g., `'DEL (Delhi)'`) | `'DEL (Delhi)'` | Yes (`required`) | HTML5 `required` | `Flight.origin` + `localStorage` |
| `#new-flight-destination` | `Destination` | `<input type="text">` | Free text (e.g., `'BOM (Mumbai)'`) | `'BOM (Mumbai)'` | Yes (`required`) | HTML5 `required` | `Flight.destination` + `localStorage` |
| `#new-flight-aircraft` | `Aircraft` | `<select>` | `aircraft` array (`${ac.aircraft_type} (${ac.registration})`) | `aircraft[0]?.id` | Yes | Valid aircraft ID | `Flight.aircraft_id` + `localStorage` |
| `#new-flight-gate` | `Vacant Gate` | `<select>` | `gates.filter(g => g.status === 'VACANT')` | `vacantGates[0]?.id` | Yes | Falls back to first vacant gate if stale; modal trigger disabled if 0 vacant gates | `Flight.gate_id` + `Gate.status = 'OCCUPIED'` |
| `#new-flight-target` | `Target Preset` | `<select>` | `35` (Regional), `40` (Narrowbody), `65` (Widebody) | `40` | Yes | Parsed via `Number(e.target.value)` | `Turnaround.target_duration_minutes` |

---

## 4.3 Turnaround Execution & Delay Log Modal (`TurnaroundExecutionView.tsx`, `DelayLogModal.tsx`)

| Field / ID | Label | Type | Accepted Values / Options | Default | Required | Validation / Constraints | Storage Target |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `#turnaround-reassign-gate` | `Reassign gate` | `<select>` | `''` (`Move Gate...`) + `vacantGates` | `''` | No | `reassignGate()` rejects `MAINTENANCE` or occupied gates | `Flight.gate_id`, `Gate.status` + `localStorage` |
| `#delay-target-flight` | `Target Flight` | `<select>` | `flights.filter(f => f.status !== 'DEPARTED')` | `selectableFlights[0]?.id` | Conditional | Rendered only when `flights` & `turnarounds` props provided and `selectableFlights.length > 0` | Passed to `onSaveDelay` → `DelayRecord.flight_id` |
| `#delay-target-task` | `Affected Operation` | `<select>` | `selectedTurnaround.tasks.filter(tk => tk.status !== 'COMPLETED')` | `selectableTasks[0]?.id` | Conditional | Auto-resets via `useEffect` when flight changes | Passed to `onSaveDelay` → `DelayRecord.task_id` |
| `#delay-duration-mins` | `Delay Duration (Minutes)` | `<input type="number">` | Integer `1` to `180` | `7` | Yes (`required`) | HTML5 `min={1} max={180} required` | `DelayRecord.delay_minutes`, `TurnaroundTask.delay_minutes`, `Flight.estimated_departure` |
| `#delay-reason-cat` | `Primary Delay Reason Category` | `<select>` | 12 `DelayReasonCategory` values | `'Ground Staff Shortage'` | Yes | Enum union `DelayReasonCategory` | `DelayRecord.reason`, `TurnaroundTask.delay_reason` |
| `#delay-remarks-notes` | `Operational Remarks / Root Cause Notes` | `<textarea>` | Free text (`rows={3}`) | `''` | Yes (`required`) | HTML5 `required` | `DelayRecord.remarks`, `TurnaroundTask.remarks` |

---

## 4.4 System Settings Master Data Forms (`SettingsView.tsx`)

| Field / ID | Label / `aria-label` | Type | Accepted Values | Default | Required | Validation / Constraints | Storage Target |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `#settings-new-gate-number` | `New Gate Number` | `<input type="text">` | Text (normalized `.trim().toUpperCase()`) | `''` | Yes (`required`) | Handler checks `if (!newGateNum.trim()) return;` | `Gate` in `TurnaroundContext.gates` + `localStorage` |
| `#settings-new-gate-terminal` | `New Gate Terminal` | `<select>` | `'Terminal 1'`, `'Terminal 2'`, `'Terminal 3'` | `'Terminal 3'` | Yes | — | `Gate.terminal` |
| `#settings-new-ac-reg` | `Aircraft Registration` | `<input type="text">` | Text (normalized `.trim().toUpperCase()`) | `''` | Yes (`required`) | Handler checks `if (!newReg.trim()) return;` | `Aircraft.registration` + `localStorage` |
| `#settings-new-ac-model` | `Aircraft Model` | `<input type="text">` | Free text | `'Airbus A320neo'` | Yes (`required`) | HTML5 `required` | `Aircraft.aircraft_type` + `localStorage` |
| `#settings-new-ac-airline` | `Aircraft Airline` | `<select>` | `airlines` array | `airlines[0]?.id` | Yes | Valid airline ID | `Aircraft.airline_id` + `localStorage` |
| `#settings-new-ac-capacity` | `Passenger Capacity` | `<input type="number">` | Integer `50` to `550` | `186` | Yes (`required`) | HTML5 `min={50} max={550} required` | `Aircraft.passenger_capacity` + `localStorage` |
