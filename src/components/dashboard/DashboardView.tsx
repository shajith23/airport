import React, { useState } from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { StatusBadge } from '../common/StatusBadge';
import { CountdownTimer } from '../common/CountdownTimer';
import { AirlineBadge } from '../common/AirlineBadge';
import { ConfirmModal } from '../common/ConfirmModal';
import { calculateProgressPercentage } from '../../utils/simulation';
import {
  ArrowRight,
  Search,
  CloudSun,
  Radio,
  AlertCircle,
  Plane,
  TrendingUp,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid } from 'recharts';

interface DashboardViewProps {
  onNavigateToTurnaround: (turnaroundId: string) => void;
  onNavigateToFlight: (flightId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigateToTurnaround,
  onNavigateToFlight,
}) => {
  const {
    kpis,
    flights,
    turnarounds,
    airlines,
    aircraft,
    gates,
    delays,
    notifications,
    conditions,
    setAirportConditions,
    toggleGateMaintenance,
  } = useTurnaround();
  const [riskFilter, setRiskFilter] = useState<'ALL' | 'ACTIVE' | 'RISK' | 'COMPLETED'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [gateConfirm, setGateConfirm] = useState<{ id: string; number: string; status: string } | null>(null);

  const delayCauseCounts: Record<string, number> = {};
  delays.forEach((d) => {
    delayCauseCounts[d.reason] = (delayCauseCounts[d.reason] || 0) + d.delay_minutes;
  });

  const chartData = Object.keys(delayCauseCounts)
    .map((key) => ({
      reason: key,
      minutes: delayCauseCounts[key],
    }))
    .sort((a, b) => b.minutes - a.minutes);

  const colors = ['#1E3A8A', '#3B82F6', '#EA580C', '#64748B', '#94A3B8'];

  const getAirline = (airlineId: string) => airlines.find((a) => a.id === airlineId);
  const getGate = (gateId: string) => gates.find((g) => g.id === gateId);
  const getAircraft = (aircraftId: string) => aircraft.find((ac) => ac.id === aircraftId);

  const allTasks = turnarounds.flatMap((ta) => ta.tasks);
  const countByCategory = (key: string) => {
    const tasks = allTasks.filter((t) => t.category === key);
    return {
      active: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
      completed: tasks.filter((t) => t.status === 'COMPLETED').length,
      delayed: tasks.filter((t) => t.status === 'DELAYED').length,
    };
  };

  const categories = [
    { name: 'Baggage Handling', ...countByCategory('Baggage') },
    { name: 'Cabin Cleaning', ...countByCategory('Cabin') },
    { name: 'Catering Uplift', ...countByCategory('Catering') },
    { name: 'Refueling Ops', ...countByCategory('Fuel') },
    { name: 'Technical Check', ...countByCategory('Technical') },
    { name: 'Passenger Gate Ops', ...countByCategory('Passenger') },
  ];

  const priorityWatchlist = turnarounds.filter(
    (ta) => ta.status === 'AT_RISK' || ta.status === 'DELAYED'
  );

  const filteredTurnarounds = turnarounds.filter((ta) => {
    const flight = flights.find((f) => f.turnaround_id === ta.id);
    if (!flight) return false;

    const matchesSearch =
      !searchQuery ||
      flight.flight_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      flight.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      flight.destination.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRisk =
      riskFilter === 'ALL' ||
      (riskFilter === 'ACTIVE' && ta.status !== 'COMPLETED') ||
      (riskFilter === 'RISK' && (ta.status === 'AT_RISK' || ta.status === 'DELAYED')) ||
      (riskFilter === 'COMPLETED' && ta.status === 'COMPLETED');

    return matchesSearch && matchesRisk;
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 pb-12 w-full">
      {/* Top Command Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            BA AREO Operations Center
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {kpis.todays_flights_count} flights today · {kpis.completed_turnarounds_count} departed ·{' '}
            {kpis.operations_efficiency_pct}% efficiency index
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex items-center gap-2 bg-white border border-[#DBEAFE] rounded-xl px-3 py-2 shadow-2xs">
            <CloudSun className="w-3.5 h-3.5 text-amber-500" />
            <select
              id="dashboard-weather-select"
              name="weather"
              aria-label="Weather condition"
              value={conditions.weather}
              onChange={(e) =>
                setAirportConditions({ weather: e.target.value as typeof conditions.weather })
              }
              className="bg-transparent font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="CLEAR">Clear · {conditions.temperature_c}°C</option>
              <option value="RAIN">Rain · Wet Ramp</option>
              <option value="FOG">Fog · Low Vis</option>
              <option value="CROSSWIND">Crosswind · 24kt</option>
            </select>
          </div>

          <div className="inline-flex items-center gap-2 bg-white border border-[#DBEAFE] rounded-xl px-3 py-2 shadow-2xs">
            <Radio className="w-3.5 h-3.5 text-blue-600" />
            <select
              id="dashboard-atc-select"
              name="atcStatus"
              aria-label="ATC status"
              value={conditions.atc_status}
              onChange={(e) =>
                setAirportConditions({ atc_status: e.target.value as typeof conditions.atc_status })
              }
              className={`bg-transparent font-semibold focus:outline-none cursor-pointer ${
                conditions.atc_status === 'NORMAL'
                  ? 'text-emerald-700'
                  : conditions.atc_status === 'SLOT_RESTRICTED'
                  ? 'text-amber-700'
                  : 'text-rose-700'
              }`}
            >
              <option value="NORMAL">ATC Normal Flow</option>
              <option value="SLOT_RESTRICTED">ATC Slot Restricted</option>
              <option value="GROUND_DELAY">ATC Ground Delay</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4 Modern Bento KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#D8E2F0] rounded-2xl p-5 shadow-[0_1px_2px_rgba(30,58,138,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Active Turnarounds</span>
            <span className="text-[11px] font-mono font-semibold text-[#1E3A8A] bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 rounded-full">
              Live
            </span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-bold tabular-nums text-[#0F172A] tracking-tight">
              {kpis.active_turnarounds_count}
            </span>
            <span className="text-xs text-slate-500">of {kpis.todays_flights_count} flights</span>
          </div>
        </div>

        <div className="bg-white border border-[#D8E2F0] rounded-2xl p-5 shadow-[0_1px_2px_rgba(30,58,138,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">On-Time Departure</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-bold tabular-nums text-[#0F172A] tracking-tight">
              {kpis.on_time_departure_pct}%
            </span>
            <span className="text-xs text-slate-500">90% target</span>
          </div>
        </div>

        <div className="bg-white border border-[#D8E2F0] rounded-2xl p-5 shadow-[0_1px_2px_rgba(30,58,138,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Avg Turnaround</span>
            <span className="text-[11px] font-mono text-slate-500">40m std</span>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-bold tabular-nums text-[#0F172A] tracking-tight">
              {kpis.average_turnaround_time_mins}m
            </span>
            <span className="text-xs text-[#1E3A8A] font-semibold">Target 40m</span>
          </div>
        </div>

        <div className="bg-white border border-[#D8E2F0] rounded-2xl p-5 shadow-[0_1px_2px_rgba(30,58,138,0.04)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-600">Delayed Flights</span>
            {kpis.delayed_flights_count > 0 && (
              <span className="text-[11px] font-semibold text-[#EA580C] bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full">
                Action
              </span>
            )}
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span
              className={`text-3xl font-bold tabular-nums tracking-tight ${
                kpis.delayed_flights_count > 0 ? 'text-[#EA580C]' : 'text-[#0F172A]'
              }`}
            >
              {kpis.delayed_flights_count}
            </span>
            <span className="text-xs text-slate-500">Avg {kpis.average_delay_mins}m</span>
          </div>
        </div>
      </div>

      {/* Asymmetric Bento Row: Terminal Gate Map (8 cols) + Priority Watchlist (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Terminal Gate Map */}
        <div className="lg:col-span-8 bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Terminal Gate Occupancy</h3>
              <p className="text-xs text-slate-500">Click an occupied bay to manage turnaround, or vacant bay for maintenance</p>
            </div>
            <div className="flex items-center gap-2">
              {['Terminal 1', 'Terminal 2', 'Terminal 3'].map((term) => {
                const termGates = gates.filter((g) => g.terminal === term);
                const occ = termGates.filter((g) => g.status === 'OCCUPIED').length;
                return (
                  <span
                    key={term}
                    className="text-[11px] font-mono text-slate-600 bg-slate-100/90 px-2.5 py-1 rounded-full"
                  >
                    {term.replace('Terminal ', 'T')}: <strong>{occ}</strong>/{termGates.length}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {gates.map((gate) => {
              const activeFlight = flights.find((f) => f.gate_id === gate.id && f.status !== 'DEPARTED');
              const activeTa = activeFlight
                ? turnarounds.find((t) => t.id === activeFlight.turnaround_id)
                : undefined;
              const airline = activeFlight ? getAirline(activeFlight.airline_id) : undefined;
              const pct = activeTa ? calculateProgressPercentage(activeTa) : 0;

              return (
                <button
                  key={gate.id}
                  onClick={() =>
                    activeTa
                      ? onNavigateToTurnaround(activeTa.id)
                      : setGateConfirm({ id: gate.id, number: gate.gate_number, status: gate.status })
                  }
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer group ${
                    activeFlight
                      ? 'bg-slate-50/70 border-[#DBEAFE] hover:bg-white hover:border-blue-400 hover:shadow-sm'
                      : gate.status === 'MAINTENANCE'
                      ? 'bg-amber-50/40 border-amber-200/70'
                      : 'bg-slate-50/40 border-dashed border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-xs text-slate-900">{gate.gate_number}</span>
                    <span className="text-[10px] font-medium text-slate-400">
                      {gate.terminal.replace('Terminal ', 'T')}
                    </span>
                  </div>

                  {activeFlight ? (
                    <div className="mt-2.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: airline?.color || '#2563eb' }}
                          />
                          <span className="font-mono font-bold text-xs text-slate-900 group-hover:text-blue-600">
                            {activeFlight.flight_number}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-500">{pct}%</span>
                      </div>
                      <div className="w-full bg-slate-200/70 rounded-full h-1 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            activeTa?.status === 'DELAYED'
                              ? 'bg-rose-500'
                              : activeTa?.status === 'AT_RISK'
                              ? 'bg-amber-500'
                              : 'bg-blue-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  ) : gate.status === 'MAINTENANCE' ? (
                    <div className="mt-2.5">
                      <span className="text-[11px] font-semibold text-amber-700 block">Maintenance</span>
                      <span className="text-[10px] text-slate-400">Click to reopen</span>
                    </div>
                  ) : (
                    <div className="mt-2.5">
                      <span className="text-[11px] font-semibold text-emerald-600 block">Vacant</span>
                      <span className="text-[10px] text-slate-400">Ready</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Priority Watchlist & Live Alerts */}
        <div className="lg:col-span-4 bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-rose-500" /> Priority Watchlist
            </h3>
            <span className="text-[11px] font-mono text-slate-500">{priorityWatchlist.length} flagged</span>
          </div>

          <div className="space-y-2 flex-1">
            {priorityWatchlist.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl">
                All active turnarounds are on track.
              </div>
            ) : (
              priorityWatchlist.slice(0, 3).map((ta) => {
                const fl = flights.find((f) => f.turnaround_id === ta.id);
                if (!fl) return null;
                return (
                  <button
                    key={ta.id}
                    onClick={() => onNavigateToTurnaround(ta.id)}
                    className="w-full p-3 rounded-xl bg-slate-50/80 hover:bg-slate-100/80 border border-slate-200/70 flex items-center justify-between text-left transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-slate-900">{fl.flight_number}</span>
                        <StatusBadge status={ta.status} size="sm" />
                      </div>
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        {fl.origin.split(' ')[0]} → {fl.destination.split(' ')[0]} · {ta.actual_duration_minutes}m / {ta.target_duration_minutes}m
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                );
              })
            )}

            <div className="pt-3 mt-3 border-t border-slate-100">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Recent Activity
              </p>
              <div className="space-y-2">
                {notifications.slice(0, 2).map((n) => (
                  <div key={n.id} className="text-[11px] text-slate-600 flex items-start justify-between gap-2">
                    <span className="truncate font-medium text-slate-700">{n.message}</span>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
                      {n.created_at.substring(11, 16)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Turnaround Board */}
      <div className="bg-white border border-[#DBEAFE] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Active Turnaround Board</h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-auto">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="dashboard-flight-search"
                name="flightSearch"
                aria-label="Search flight or route"
                type="text"
                placeholder="Search flight or route..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-50 border border-[#DBEAFE] rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 w-full sm:w-48"
              />
            </div>

            <div className="flex items-center bg-slate-100/90 rounded-xl p-1 text-[11px] overflow-x-auto max-w-full">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'ACTIVE', label: 'Active' },
                  { id: 'RISK', label: 'At Risk' },
                  { id: 'COMPLETED', label: 'Done' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setRiskFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                    riskFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/60 text-slate-500 font-medium border-b border-slate-100">
              <tr>
                <th className="py-3 px-5">Flight</th>
                <th className="py-3 px-4">Route</th>
                <th className="py-3 px-4">Aircraft & Gate</th>
                <th className="py-3 px-4">Schedule</th>
                <th className="py-3 px-4">Clock</th>
                <th className="py-3 px-4">Current Task</th>
                <th className="py-3 px-4">Progress</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTurnarounds.map((ta) => {
                const flight = flights.find((f) => f.turnaround_id === ta.id);
                if (!flight) return null;

                const airline = getAirline(flight.airline_id);
                const gate = getGate(flight.gate_id);
                const ac = getAircraft(flight.aircraft_id);
                const currentTask =
                  ta.tasks.find((t) => t.status === 'IN_PROGRESS' || t.status === 'DELAYED') ||
                  ta.tasks[0];
                const taskPct = calculateProgressPercentage(ta);

                return (
                  <tr key={ta.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5">
                      <button
                        onClick={() => onNavigateToFlight(flight.id)}
                        className="flex items-center gap-2.5 text-left group"
                      >
                        <AirlineBadge airline={airline} />
                        <div>
                          <span className="font-mono font-bold text-slate-900 group-hover:text-blue-600 block leading-tight">
                            {flight.flight_number}
                          </span>
                          <span className="text-[11px] text-slate-400 block">{airline?.name}</span>
                        </div>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="font-semibold text-slate-900">{flight.origin.split(' ')[0]}</span>
                        <span className="text-slate-300">··</span>
                        <Plane className="w-3 h-3 text-blue-600" />
                        <span className="text-slate-300">··</span>
                        <span className="font-semibold text-slate-900">{flight.destination.split(' ')[0]}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-800 font-semibold block">{ac?.aircraft_type}</span>
                      <span className="text-[11px] font-mono text-slate-500">
                        Gate {gate?.gate_number} · {gate?.terminal.replace('Terminal ', 'T')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600 text-[11px] tabular-nums whitespace-nowrap">
                      <div>Arr {flight.arrival_time.substring(11, 16)}</div>
                      <div className="text-slate-400">Dep {flight.scheduled_departure.substring(11, 16)}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <CountdownTimer turnaround={ta} compact={true} />
                    </td>
                    <td className="py-3.5 px-4 max-w-[190px]">
                      <span className="font-medium text-slate-800 block truncate">{currentTask?.task_name}</span>
                      <span className="text-[11px] text-slate-400 truncate block">{currentTask?.team_name}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] tabular-nums text-slate-700">
                      <span className="font-semibold">{taskPct}%</span>
                      <span className="text-slate-400 ml-1">
                        ({ta.tasks.filter((t) => t.status === 'COMPLETED').length}/{ta.tasks.length})
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={ta.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => onNavigateToTurnaround(ta.id)}
                        className="inline-flex items-center text-xs font-semibold text-[#1E3A8A] hover:text-white bg-[#EFF6FF] hover:bg-[#1E3A8A] border border-[#BFDBFE] hover:border-[#1E3A8A] px-3 py-1.5 rounded-xl transition-colors duration-200"
                      >
                        Execute <ArrowRight className="w-3 h-3 ml-1" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredTurnarounds.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400 text-xs">
                    No turnaround operations match the current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom 2-Column Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Ground Disciplines</h3>
            <span className="text-xs text-slate-400">6 active teams</span>
          </div>

          <div className="divide-y divide-slate-100">
            {categories.map((cat) => (
              <div key={cat.name} className="py-2.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-800">{cat.name}</span>
                <div className="flex items-center gap-4 font-mono text-[11px] tabular-nums">
                  <span className="text-slate-500">{cat.active} active</span>
                  <span className="text-slate-500">{cat.completed} done</span>
                  {cat.delayed > 0 ? (
                    <span className="text-rose-600 font-semibold">{cat.delayed} delayed</span>
                  ) : (
                    <span className="text-emerald-600 font-medium">On time</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900">Delay Attribution (Minutes)</h3>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {delays.reduce((a, b) => a + b.delay_minutes, 0)}m total
            </span>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" stroke="#cbd5e1" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis
                  dataKey="reason"
                  type="category"
                  stroke="#cbd5e1"
                  tick={{ fontSize: 11, fill: '#334155' }}
                  width={135}
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#0f172a',
                    boxShadow: '0 4px 12px rgba(15,23,42,0.06)',
                  }}
                  formatter={(val: unknown) => [`${val} mins`, 'Impact']}
                />
                <Bar dataKey="minutes" radius={[0, 6, 6, 0]} barSize={16}>
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!gateConfirm}
        title={
          gateConfirm?.status === 'MAINTENANCE'
            ? `Reopen Gate ${gateConfirm?.number}?`
            : `Set Gate ${gateConfirm?.number} to Maintenance?`
        }
        message={
          gateConfirm?.status === 'MAINTENANCE'
            ? `Gate ${gateConfirm?.number} will become VACANT and available for incoming flights.`
            : `Gate ${gateConfirm?.number} will be marked as MAINTENANCE and excluded from new flight assignments.`
        }
        confirmLabel={gateConfirm?.status === 'MAINTENANCE' ? 'Reopen Gate' : 'Set Maintenance'}
        variant="primary"
        onConfirm={() => gateConfirm && toggleGateMaintenance(gateConfirm.id)}
        onCancel={() => setGateConfirm(null)}
      />
    </div>
  );
};
