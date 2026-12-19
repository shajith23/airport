import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import type {
  Flight,
  Turnaround,
  GroundTeam,
  DelayRecord,
  OperationalNotification,
  Airline,
  Aircraft,
  Gate,
  SystemKPIs,
  DelayReasonCategory,
  TaskStatus,
  AuditLogEntry,
  AirportConditions,
} from '../types';
import {
  INITIAL_AIRLINES,
  INITIAL_AIRCRAFT,
  INITIAL_GATES,
  INITIAL_GROUND_TEAMS,
  createInitialFlightsAndTurnarounds,
  INITIAL_DELAYS,
  INITIAL_NOTIFICATIONS,
  buildStandardTurnaroundTasks,
} from '../utils/seedData';
import { calculateSystemKPIs } from '../utils/kpiCalculations';
import { calculateTurnaroundRisk, getUnmetPrerequisites } from '../utils/simulation';
import { useRole } from './RoleContext';

const STORAGE_KEY = 'aero_turnaround_state_v2';

interface PersistedState {
  flights: Flight[];
  turnarounds: Turnaround[];
  delays: DelayRecord[];
  notifications: OperationalNotification[];
  gates: Gate[];
  aircraft: Aircraft[];
  auditLogs: AuditLogEntry[];
}

const DEFAULT_CONDITIONS: AirportConditions = {
  weather: 'CLEAR',
  temperature_c: 29,
  wind_kt: 11,
  visibility_km: 10,
  atc_status: 'NORMAL',
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.flights) &&
        Array.isArray(parsed.turnarounds) &&
        Array.isArray(parsed.delays) &&
        Array.isArray(parsed.notifications)
      ) {
        return {
          flights: parsed.flights,
          turnarounds: parsed.turnarounds,
          delays: parsed.delays,
          notifications: parsed.notifications,
          gates: Array.isArray(parsed.gates) ? parsed.gates : INITIAL_GATES,
          aircraft: Array.isArray(parsed.aircraft) ? parsed.aircraft : INITIAL_AIRCRAFT,
          auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        };
      }
    }
  } catch {
    // Fallback to seed data if storage is unavailable or corrupted
  }
  const initialData = createInitialFlightsAndTurnarounds();
  return {
    flights: initialData.flights,
    turnarounds: initialData.turnarounds,
    delays: INITIAL_DELAYS,
    notifications: INITIAL_NOTIFICATIONS,
    gates: INITIAL_GATES,
    aircraft: INITIAL_AIRCRAFT,
    auditLogs: [
      {
        id: 'audit-init-1',
        timestamp: new Date().toISOString(),
        actor_role: 'System Engine',
        action: 'FLIGHT_CREATED',
        flight_number: 'ALL',
        details: 'Initialized 8 airport ramp turnarounds across Terminals 1–3.',
      },
    ],
  };
}

export interface NewFlightInput {
  flightNumber: string;
  airlineId: string;
  aircraftId: string;
  gateId: string;
  origin: string;
  destination: string;
  targetDurationMinutes: number;
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'warning';
}

interface TurnaroundContextType {
  flights: Flight[];
  turnarounds: Turnaround[];
  groundTeams: GroundTeam[];
  delays: DelayRecord[];
  notifications: OperationalNotification[];
  toast: ToastMessage | null;
  dismissToast: () => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  auditLogs: AuditLogEntry[];
  conditions: AirportConditions;
  airlines: Airline[];
  aircraft: Aircraft[];
  gates: Gate[];
  kpis: SystemKPIs;
  // Simulation Controls
  isSimulating: boolean;
  simSpeed: number; // 1, 5, 10
  simTime: Date;
  toggleSimulating: () => void;
  setSimSpeed: (speed: number) => void;
  setAirportConditions: (next: Partial<AirportConditions>) => void;
  // Actions
  startTask: (turnaroundId: string, taskId: string) => void;
  completeTask: (turnaroundId: string, taskId: string) => void;
  logDelay: (
    flightId: string,
    taskId: string,
    delayMinutes: number,
    reason: DelayReasonCategory,
    remarks: string,
    isSimulated?: boolean
  ) => void;
  addFlightAndTurnaround: (input: NewFlightInput) => void;
  reassignGate: (flightId: string, newGateId: string) => { ok: boolean; reason?: string };
  toggleGateMaintenance: (gateId: string) => void;
  addGate: (gateNumber: string, terminal: string) => void;
  addAircraft: (registration: string, aircraftType: string, airlineId: string, passengerCapacity: number) => void;
  dispatchReserveCrew: (teamId: string) => void;
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;
  resetSimulationData: () => void;
}

const TurnaroundContext = createContext<TurnaroundContextType | undefined>(undefined);

export const TurnaroundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { roleName } = useRole();
  const [airlines] = useState<Airline[]>(INITIAL_AIRLINES);

  const [initialState] = useState<PersistedState>(() => loadInitialState());
  const [flights, setFlights] = useState<Flight[]>(initialState.flights);
  const [turnarounds, setTurnarounds] = useState<Turnaround[]>(initialState.turnarounds);
  const [delays, setDelays] = useState<DelayRecord[]>(initialState.delays);
  const [notifications, setNotifications] = useState<OperationalNotification[]>(initialState.notifications);
  const [gates, setGates] = useState<Gate[]>(initialState.gates);
  const [aircraft, setAircraft] = useState<Aircraft[]>(initialState.aircraft);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(initialState.auditLogs);
  const [conditions, setConditions] = useState<AirportConditions>(DEFAULT_CONDITIONS);
  const [teamBoosts, setTeamBoosts] = useState<Record<string, number>>({});
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const dismissToast = () => {
    setToast(null);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  };

  const showToast = (text: string, tone: ToastMessage['tone'] = 'info') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: `toast-${Date.now()}`, text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3500);
  };

  // Simulation parameters
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<number>(1);
  const [simTime, setSimTime] = useState<Date>(new Date());

  // Track SLA escalation alerts so each tier fires once per turnaround
  const slaSentRef = useRef<Set<string>>(new Set());

  // Persist operational state to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        flights,
        turnarounds,
        delays,
        notifications,
        gates,
        aircraft,
        auditLogs,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota/availability errors
    }
  }, [flights, turnarounds, delays, notifications, gates, aircraft, auditLogs]);

  const appendAudit = (
    action: AuditLogEntry['action'],
    flightNumber: string,
    details: string,
    actorOverride?: string
  ) => {
    const entry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      actor_role: actorOverride || roleName,
      action,
      flight_number: flightNumber,
      details,
    };
    setAuditLogs((prev) => [entry, ...prev].slice(0, 100));
  };

  const addNotification = (
    title: string,
    message: string,
    type: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS',
    flight_id?: string
  ) => {
    const newNotif: OperationalNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title,
      message,
      type,
      read: false,
      flight_id,
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // Real-time Simulation Tick Loop + Automated SLA Escalation
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      setSimTime((prev) => new Date(prev.getTime() + 1000 * simSpeed));

      setTurnarounds((prevTurnarounds) =>
        prevTurnarounds.map((ta) => {
          if (ta.status === 'COMPLETED') return ta;

          const updatedTasks = ta.tasks.map((task) => {
            if (task.status === 'IN_PROGRESS' || task.status === 'DELAYED') {
              const newActualMins = task.actual_duration_minutes + (1 / 60) * simSpeed;
              let newStatus: TaskStatus = task.status;
              let delayMins = task.delay_minutes;

              if (newActualMins > task.expected_duration_minutes && task.status !== 'DELAYED') {
                newStatus = 'DELAYED';
                delayMins = Math.round(newActualMins - task.expected_duration_minutes);
              }

              return {
                ...task,
                actual_duration_minutes: Math.round(newActualMins * 10) / 10,
                status: newStatus,
                delay_minutes: delayMins,
              };
            }
            return task;
          });

          const allCompleted = updatedTasks.every((t) => t.status === 'COMPLETED');
          const newActualTA = Math.round((ta.actual_duration_minutes + (1 / 60) * simSpeed) * 10) / 10;
          const newStatus = allCompleted ? 'COMPLETED' : calculateTurnaroundRisk({ ...ta, actual_duration_minutes: newActualTA, tasks: updatedTasks });

          // SLA Escalation check (80% warning, 100% critical)
          const pct = newActualTA / ta.target_duration_minutes;
          const fl = flights.find((f) => f.turnaround_id === ta.id);
          if (fl && !allCompleted) {
            const warnKey = `${ta.id}-80`;
            const critKey = `${ta.id}-100`;
            if (pct >= 1 && !slaSentRef.current.has(critKey)) {
              slaSentRef.current.add(critKey);
              addNotification(
                `SLA Critical Overrun`,
                `Flight ${fl.flight_number} exceeded ${ta.target_duration_minutes}m target turnaround window.`,
                'CRITICAL',
                fl.id
              );
              appendAudit('SLA_ESCALATION', fl.flight_number, `Critical SLA overrun at ${newActualTA}m`, 'SLA Monitor');
            } else if (pct >= 0.8 && pct < 1 && !slaSentRef.current.has(warnKey)) {
              slaSentRef.current.add(warnKey);
              addNotification(
                `SLA 80% Threshold`,
                `Flight ${fl.flight_number} reached 80% of target turnaround (${newActualTA}m / ${ta.target_duration_minutes}m).`,
                'WARNING',
                fl.id
              );
            }
          }

          return {
            ...ta,
            actual_duration_minutes: newActualTA,
            status: newStatus,
            tasks: updatedTasks,
          };
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [isSimulating, simSpeed, flights]);

  const startTask = (turnaroundId: string, taskId: string) => {
    const ta = turnarounds.find((t) => t.id === turnaroundId);
    const flight = flights.find((f) => f.turnaround_id === turnaroundId);
    const targetTask = ta?.tasks.find((tk) => tk.id === taskId);
    if (!ta || !targetTask) return;

    const unmet = getUnmetPrerequisites(targetTask, ta.tasks);
    if (unmet.length > 0 && flight) {
      const msg = `Waiting on ${unmet.map((u) => `#${u.sequence_order} ${u.task_name}`).join(', ')}`;
      showToast(msg, 'warning');
      addNotification(
        `Prerequisite Required`,
        `Cannot start "${targetTask.task_name}" on ${flight.flight_number} until ${unmet.map((u) => u.task_name).join(', ')} completes.`,
        'WARNING',
        flight.id
      );
      return;
    }

    setTurnarounds((prev) =>
      prev.map((item) => {
        if (item.id !== turnaroundId) return item;
        const updatedTasks = item.tasks.map((task) =>
          task.id === taskId
            ? { ...task, status: 'IN_PROGRESS' as const, start_time: new Date().toISOString() }
            : task
        );
        return {
          ...item,
          tasks: updatedTasks,
          status: calculateTurnaroundRisk({ ...item, tasks: updatedTasks }),
        };
      })
    );

    if (flight) {
      if (targetTask.task_type === 'BOARDING') {
        setFlights((prev) =>
          prev.map((f) => (f.id === flight.id ? { ...f, status: 'BOARDING' } : f))
        );
      }
      showToast(`Started "${targetTask.task_name}" (${flight.flight_number})`, 'info');
      addNotification(
        `Operation Started`,
        `Task "${targetTask.task_name}" started for Flight ${flight.flight_number}.`,
        'INFO',
        flight.id
      );
      appendAudit('TASK_STARTED', flight.flight_number, `Started "${targetTask.task_name}"`);
    }
  };

  const completeTask = (turnaroundId: string, taskId: string) => {
    const nowIso = new Date().toISOString();
    let turnaroundCompleted = false;

    setTurnarounds((prev) =>
      prev.map((ta) => {
        if (ta.id !== turnaroundId) return ta;
        const updatedTasks = ta.tasks.map((task) =>
          task.id === taskId
            ? { ...task, status: 'COMPLETED' as const, end_time: nowIso }
            : task
        );

        const allDone = updatedTasks.every((t) => t.status === 'COMPLETED');
        if (allDone) turnaroundCompleted = true;
        const newStatus = allDone ? 'COMPLETED' : calculateTurnaroundRisk({ ...ta, tasks: updatedTasks });

        return {
          ...ta,
          status: newStatus,
          end_time: allDone ? nowIso : ta.end_time,
          tasks: updatedTasks,
        };
      })
    );

    const ta = turnarounds.find((t) => t.id === turnaroundId);
    const flight = flights.find((f) => f.turnaround_id === turnaroundId);
    if (ta && flight) {
      if (turnaroundCompleted) {
        setFlights((prev) =>
          prev.map((f) =>
            f.id === flight.id ? { ...f, status: 'DEPARTED', actual_departure: nowIso } : f
          )
        );
        setGates((prev) =>
          prev.map((g) => (g.id === flight.gate_id ? { ...g, status: 'VACANT' } : g))
        );
      }
      const task = ta.tasks.find((tk) => tk.id === taskId);
      if (task) {
        showToast(`Completed "${task.task_name}" (${flight.flight_number})`, 'success');
        addNotification(
          `Operation Completed`,
          `Task "${task.task_name}" completed for Flight ${flight.flight_number}.`,
          'SUCCESS',
          flight.id
        );
        appendAudit('TASK_COMPLETED', flight.flight_number, `Completed "${task.task_name}"`);
      }
    }
  };

  const logDelay = (
    flightId: string,
    taskId: string,
    delayMinutes: number,
    reason: DelayReasonCategory,
    remarks: string,
    isSimulated = false
  ) => {
    const flight = flights.find((f) => f.id === flightId);
    const turnaround = turnarounds.find((t) => t.flight_id === flightId);
    if (!flight || !turnaround) return;

    const task = turnaround.tasks.find((tk) => tk.id === taskId);
    const taskName = task ? task.task_name : 'Ground Operation';
    const teamId = task ? task.team_id : 'team-baggage';
    const teamName = task ? task.team_name : 'Ground Operations Team';

    const newDelayRecord: DelayRecord = {
      id: `del-${Date.now()}`,
      flight_id: flightId,
      flight_number: flight.flight_number,
      task_id: taskId,
      task_name: taskName,
      delay_minutes: delayMinutes,
      reason,
      remarks: isSimulated ? `[SIMULATED] ${remarks}` : remarks,
      reported_by_name: roleName,
      created_at: new Date().toISOString(),
      team_id: teamId,
      team_name: teamName,
    };

    setDelays((prev) => [newDelayRecord, ...prev]);

    setTurnarounds((prev) =>
      prev.map((ta) => {
        if (ta.flight_id !== flightId) return ta;
        const updatedTasks = ta.tasks.map((tk) =>
          tk.id === taskId
            ? {
                ...tk,
                status: 'DELAYED' as const,
                delay_minutes: tk.delay_minutes + delayMinutes,
                delay_reason: reason,
                remarks: newDelayRecord.remarks,
              }
            : tk
        );
        return {
          ...ta,
          status: calculateTurnaroundRisk({ ...ta, tasks: updatedTasks }),
          tasks: updatedTasks,
        };
      })
    );

    setFlights((prev) =>
      prev.map((f) => {
        if (f.id !== flightId) return f;
        const curETD = new Date(f.estimated_departure);
        curETD.setMinutes(curETD.getMinutes() + delayMinutes);
        return {
          ...f,
          estimated_departure: curETD.toISOString(),
          status: f.status === 'DEPARTED' ? 'DEPARTED' : 'IN_TURNAROUND',
        };
      })
    );

    showToast(
      isSimulated
        ? `Simulated +${delayMinutes}m delay on ${flight.flight_number}`
        : `Delay (+${delayMinutes}m) logged for ${flight.flight_number}`,
      'warning'
    );
    addNotification(
      isSimulated ? `Disruption Simulated (+${delayMinutes}m)` : `Delay Recorded (+${delayMinutes} min)`,
      `Flight ${flight.flight_number} ${taskName} delayed by ${delayMinutes}m. Reason: ${reason}`,
      'WARNING',
      flightId
    );
    appendAudit(
      isSimulated ? 'DISRUPTION_SIM' : 'DELAY_LOGGED',
      flight.flight_number,
      `${taskName} +${delayMinutes}m (${reason})`
    );
  };

  const addFlightAndTurnaround = (input: NewFlightInput) => {
    const now = new Date();
    const schDep = new Date(now.getTime() + input.targetDurationMinutes * 60 * 1000);
    const flightId = `fl-${Date.now()}`;
    const taId = `ta-${Date.now()}`;

    const newFlight: Flight = {
      id: flightId,
      flight_number: input.flightNumber.toUpperCase(),
      airline_id: input.airlineId,
      aircraft_id: input.aircraftId,
      gate_id: input.gateId,
      origin: input.origin,
      destination: input.destination,
      arrival_time: now.toISOString(),
      scheduled_departure: schDep.toISOString(),
      estimated_departure: schDep.toISOString(),
      status: 'IN_TURNAROUND',
      turnaround_id: taId,
    };

    const newTurnaround: Turnaround = {
      id: taId,
      flight_id: flightId,
      target_duration_minutes: input.targetDurationMinutes,
      start_time: now.toISOString(),
      actual_duration_minutes: 0,
      status: 'ON_TRACK',
      tasks: buildStandardTurnaroundTasks(taId, input.targetDurationMinutes),
    };

    setFlights((prev) => [newFlight, ...prev]);
    setTurnarounds((prev) => [newTurnaround, ...prev]);
    setGates((prev) =>
      prev.map((g) => (g.id === input.gateId ? { ...g, status: 'OCCUPIED' } : g))
    );

    const gate = gates.find((g) => g.id === input.gateId);
    showToast(`Scheduled ${newFlight.flight_number} at Gate ${gate?.gate_number || ''}`, 'success');
    addNotification(
      `New Flight Scheduled`,
      `Flight ${newFlight.flight_number} docked at Gate ${gate?.gate_number || ''} (${input.targetDurationMinutes}m target).`,
      'INFO',
      flightId
    );
    appendAudit(
      'FLIGHT_CREATED',
      newFlight.flight_number,
      `Created ${input.origin} → ${input.destination} at Gate ${gate?.gate_number || input.gateId}`
    );
  };

  const reassignGate = (flightId: string, newGateId: string): { ok: boolean; reason?: string } => {
    const flight = flights.find((f) => f.id === flightId);
    const targetGate = gates.find((g) => g.id === newGateId);
    if (!flight || !targetGate) return { ok: false, reason: 'Flight or gate not found.' };
    if (targetGate.status === 'MAINTENANCE') {
      return { ok: false, reason: `Gate ${targetGate.gate_number} is under maintenance.` };
    }
    const conflictFlight = flights.find(
      (f) => f.gate_id === newGateId && f.id !== flightId && f.status !== 'DEPARTED'
    );
    if (conflictFlight) {
      return {
        ok: false,
        reason: `Gate ${targetGate.gate_number} is currently occupied by ${conflictFlight.flight_number}.`,
      };
    }

    const oldGateId = flight.gate_id;
    setFlights((prev) =>
      prev.map((f) => (f.id === flightId ? { ...f, gate_id: newGateId } : f))
    );
    setGates((prev) =>
      prev.map((g) => {
        if (g.id === oldGateId) return { ...g, status: 'VACANT' };
        if (g.id === newGateId) return { ...g, status: 'OCCUPIED' };
        return g;
      })
    );

    showToast(`Moved ${flight.flight_number} to Gate ${targetGate.gate_number}`, 'success');
    addNotification(
      `Gate Reassigned`,
      `Flight ${flight.flight_number} moved to Gate ${targetGate.gate_number} (${targetGate.terminal}).`,
      'INFO',
      flightId
    );
    appendAudit(
      'GATE_REASSIGNED',
      flight.flight_number,
      `Moved to Gate ${targetGate.gate_number} (${targetGate.terminal})`
    );
    return { ok: true };
  };

  const toggleGateMaintenance = (gateId: string) => {
    const gate = gates.find((g) => g.id === gateId);
    if (!gate || gate.status === 'OCCUPIED') return;
    const nextStatus = gate.status === 'MAINTENANCE' ? 'VACANT' : 'MAINTENANCE';
    setGates((prev) =>
      prev.map((g) => (g.id === gateId ? { ...g, status: nextStatus } : g))
    );
    showToast(`Gate ${gate.gate_number} set to ${nextStatus}`, 'info');
  };

  const addGate = (gateNumber: string, terminal: string) => {
    const newGate: Gate = {
      id: `gate-${Date.now()}`,
      gate_number: gateNumber.toUpperCase(),
      terminal,
      status: 'VACANT',
    };
    setGates((prev) => [...prev, newGate]);
    addNotification(`Gate Added`, `Gate ${newGate.gate_number} (${terminal}) registered as VACANT.`, 'INFO');
    appendAudit('FLIGHT_CREATED', 'GATE', `Added Gate ${newGate.gate_number} (${terminal})`);
  };

  const addAircraft = (
    registration: string,
    aircraftType: string,
    airlineId: string,
    passengerCapacity: number
  ) => {
    const newAc: Aircraft = {
      id: `ac-${Date.now()}`,
      registration: registration.toUpperCase(),
      aircraft_type: aircraftType,
      airline_id: airlineId,
      passenger_capacity: passengerCapacity,
    };
    setAircraft((prev) => [...prev, newAc]);
    addNotification(`Aircraft Registered`, `${newAc.aircraft_type} (${newAc.registration}) added to fleet.`, 'INFO');
    appendAudit('FLIGHT_CREATED', 'FLEET', `Registered ${newAc.aircraft_type} (${newAc.registration})`);
  };

  const setAirportConditions = (next: Partial<AirportConditions>) => {
    const prev = conditions;
    setConditions((current) => ({ ...current, ...next }));

    if (next.weather && next.weather !== prev.weather) {
      addNotification(
        next.weather === 'CLEAR' ? `Weather Cleared` : `Weather Advisory: ${next.weather}`,
        next.weather === 'CLEAR'
          ? 'Ramp weather returned to CLEAR conditions.'
          : `Ramp operations adjusted for ${next.weather} conditions; ETD forecasts updated.`,
        next.weather === 'CLEAR' ? 'INFO' : 'WARNING'
      );
      appendAudit('DISRUPTION_SIM', 'AIRPORT', `Weather changed to ${next.weather}`);
    }
    if (next.atc_status && next.atc_status !== prev.atc_status) {
      addNotification(
        `ATC Flow Update: ${next.atc_status.replace('_', ' ')}`,
        `Air Traffic Control status set to ${next.atc_status.replace('_', ' ')}.`,
        next.atc_status === 'NORMAL' ? 'INFO' : 'WARNING'
      );
      appendAudit('DISRUPTION_SIM', 'AIRPORT', `ATC status changed to ${next.atc_status}`);
    }
  };

  const dispatchReserveCrew = (teamId: string) => {
    const team = INITIAL_GROUND_TEAMS.find((t) => t.id === teamId);
    if (!team) return;
    setTeamBoosts((prev) => ({ ...prev, [teamId]: (prev[teamId] || 0) + 2 }));
    showToast(`+2 reserve crew dispatched to ${team.team_name}`, 'success');
    addNotification(
      `Reserve Crew Dispatched`,
      `+2 reserve personnel assigned to ${team.team_name} to balance ramp workload.`,
      'SUCCESS'
    );
    appendAudit('TASK_STARTED', 'RAMP', `Dispatched +2 reserve staff to ${team.team_name}`);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    showToast('All operational alerts cleared', 'info');
  };

  const resetSimulationData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    slaSentRef.current.clear();
    const resetData = createInitialFlightsAndTurnarounds();
    setFlights(resetData.flights);
    setTurnarounds(resetData.turnarounds);
    setDelays(INITIAL_DELAYS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setGates(INITIAL_GATES);
    setAircraft(INITIAL_AIRCRAFT);
    showToast('Simulation data reset to baseline', 'info');
    setConditions(DEFAULT_CONDITIONS);
    setTeamBoosts({});
    setAuditLogs([
      {
        id: `audit-reset-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor_role: roleName,
        action: 'FLIGHT_CREATED',
        flight_number: 'ALL',
        details: 'Simulation data reset to baseline airport schedule.',
      },
    ]);
  };

  const toggleSimulating = () => setIsSimulating((prev) => !prev);

  const groundTeams: GroundTeam[] = useMemo(() => {
    const allTasks = turnarounds.flatMap((ta) => ta.tasks);
    return INITIAL_GROUND_TEAMS.map((team) => {
      const teamTasks = allTasks.filter((t) => t.team_id === team.id);
      const activeCount = teamTasks.filter(
        (t) => t.status === 'IN_PROGRESS' || t.status === 'DELAYED'
      ).length;
      const completedCount = teamTasks.filter((t) => t.status === 'COMPLETED').length;
      const delayedCount = teamTasks.filter((t) => t.status === 'DELAYED').length;

      return {
        ...team,
        staff_count: team.staff_count + (teamBoosts[team.id] || 0),
        active_tasks_count: activeCount,
        completed_tasks_today: team.completed_tasks_today + completedCount,
        delayed_tasks_today: delayedCount,
        status: activeCount > 0 ? 'BUSY' : 'AVAILABLE',
      };
    });
  }, [turnarounds, teamBoosts]);

  const kpis: SystemKPIs = calculateSystemKPIs(flights, turnarounds, delays);

  return (
    <TurnaroundContext.Provider
      value={{
        flights,
        turnarounds,
        groundTeams,
        delays,
        notifications,
        toast,
        dismissToast,
        showToast,
        auditLogs,
        conditions,
        airlines,
        aircraft,
        gates,
        kpis,
        isSimulating,
        simSpeed,
        simTime,
        toggleSimulating,
        setSimSpeed,
        setAirportConditions,
        startTask,
        completeTask,
        logDelay,
        addFlightAndTurnaround,
        reassignGate,
        toggleGateMaintenance,
        addGate,
        addAircraft,
        dispatchReserveCrew,
        markNotificationRead,
        clearAllNotifications,
        resetSimulationData,
      }}
    >
      {children}
    </TurnaroundContext.Provider>
  );
};

export const useTurnaround = () => {
  const context = useContext(TurnaroundContext);
  if (!context) {
    throw new Error('useTurnaround must be used within a TurnaroundProvider');
  }
  return context;
};
