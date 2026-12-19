import React, { useState } from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { StatusBadge } from '../common/StatusBadge';
import { AirlineBadge } from '../common/AirlineBadge';
import { Search, Filter, ArrowUpRight, Plane, ArrowRight, Plus, X } from 'lucide-react';

interface FlightManagementViewProps {
  onSelectFlight: (flightId: string) => void;
  onNavigateToTurnaround: (turnaroundId: string) => void;
}

export const FlightManagementView: React.FC<FlightManagementViewProps> = ({
  onSelectFlight,
  onNavigateToTurnaround,
}) => {
  const { flights, turnarounds, airlines, aircraft, gates, addFlightAndTurnaround } = useTurnaround();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  const vacantGates = gates.filter((g) => g.status === 'VACANT');
  const [flightNumber, setFlightNumber] = useState('AI-509');
  const [airlineId, setAirlineId] = useState(airlines[0]?.id || 'air-1');
  const [aircraftId, setAircraftId] = useState(aircraft[0]?.id || 'ac-1');
  const [gateId, setGateId] = useState(vacantGates[0]?.id || gates[0]?.id || 'gate-7');
  const [origin, setOrigin] = useState('DEL (Delhi)');
  const [destination, setDestination] = useState('BOM (Mumbai)');
  const [targetMins, setTargetMins] = useState(40);

  const filteredFlights = flights.filter((f) => {
    const matchesSearch =
      f.flight_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.destination.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || f.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getAirline = (id: string) => airlines.find((a) => a.id === id);
  const getAircraft = (id: string) => aircraft.find((ac) => ac.id === id);
  const getGate = (id: string) => gates.find((g) => g.id === id);

  const handleCreateFlight = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenGate = vacantGates.find((g) => g.id === gateId)?.id || vacantGates[0]?.id || gateId;
    addFlightAndTurnaround({
      flightNumber,
      airlineId,
      aircraftId,
      gateId: chosenGate,
      origin,
      destination,
      targetDurationMinutes: targetMins,
    });
    setIsNewModalOpen(false);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 pb-12 w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center">
            <Plane className="w-5 h-5 text-[#1E3A8A] mr-2.5" /> Flight Management & Operations Roster
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor incoming/outgoing flights, aircraft specs, gate allocations, and schedule new turnarounds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              id="flights-search-input"
              name="flightSearch"
              aria-label="Search flights by number, origin, or destination"
              type="text"
              placeholder="Search flight, route..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 font-mono"
            />
          </div>

          <div className="flex items-center space-x-1 bg-slate-100 border border-[#DBEAFE] rounded-xl p-1 text-xs overflow-x-auto max-w-full">
            <Filter className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1" />
            {['ALL', 'IN_TURNAROUND', 'BOARDING', 'DEPARTED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                  statusFilter === st
                    ? 'bg-white text-[#1E3A8A] shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              if (vacantGates[0]) setGateId(vacantGates[0].id);
              setIsNewModalOpen(true);
            }}
            disabled={vacantGates.length === 0}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center shadow-xs transition-all ${
              vacantGates.length === 0
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-[#1E3A8A] hover:bg-blue-900 text-white'
            }`}
            title={vacantGates.length === 0 ? 'No vacant gates available' : 'Schedule a new flight turnaround'}
          >
            <Plus className="w-4 h-4 mr-1" /> Schedule Flight
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#DBEAFE] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-slate-50/90 text-slate-500 font-mono text-[10px] uppercase tracking-wider border-b border-[#DBEAFE]">
              <tr>
                <th className="py-3 px-4">Flight</th>
                <th className="py-3 px-4">Airline</th>
                <th className="py-3 px-4">Route</th>
                <th className="py-3 px-4">Aircraft</th>
                <th className="py-3 px-4">Gate</th>
                <th className="py-3 px-4">Arrival</th>
                <th className="py-3 px-4">Sch. Departure</th>
                <th className="py-3 px-4">Turnaround Risk</th>
                <th className="py-3 px-4">Flight Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFlights.map((f) => {
                const airline = getAirline(f.airline_id);
                const ac = getAircraft(f.aircraft_id);
                const gate = getGate(f.gate_id);
                const turnaround = turnarounds.find((t) => t.id === f.turnaround_id);

                return (
                  <tr key={f.id} className="hover:bg-[#EFF6FF]/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      <button onClick={() => onSelectFlight(f.id)} className="hover:text-blue-600 flex items-center gap-2.5">
                        <AirlineBadge airline={airline} />
                        <span className="flex items-center">
                          {f.flight_number}
                          <ArrowUpRight className="w-3 h-3 ml-1 opacity-50" />
                        </span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-700">
                      {airline?.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">
                      {f.origin} → {f.destination}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700">
                      <span className="font-semibold text-slate-900">{ac?.aircraft_type}</span>
                      <br />
                      <span className="text-[10px] text-slate-500">{ac?.registration} ({ac?.passenger_capacity} seats)</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-emerald-700 font-bold">
                      {gate?.gate_number} ({gate?.terminal})
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700 tabular-nums">
                      {f.arrival_time.substring(11, 16)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700 tabular-nums">
                      {f.scheduled_departure.substring(11, 16)}
                    </td>
                    <td className="py-3.5 px-4">
                      {turnaround && <StatusBadge status={turnaround.status} size="sm" />}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={f.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => onSelectFlight(f.id)}
                        className="text-xs text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-xl border border-slate-200 font-medium transition-colors"
                      >
                        Details
                      </button>
                      {turnaround && (
                        <button
                          onClick={() => onNavigateToTurnaround(turnaround.id)}
                          className="text-xs font-semibold text-[#1E3A8A] hover:text-white bg-[#EFF6FF] hover:bg-[#1E3A8A] px-2.5 py-1.5 rounded-xl border border-[#BFDBFE] hover:border-sky-600 transition-colors inline-flex items-center"
                        >
                          Timeline <ArrowRight className="w-3 h-3 ml-1" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schedule New Flight Modal */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setIsNewModalOpen(false)}>
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-2">
                <Plane className="w-5 h-5 text-[#1E3A8A]" />
                <h3 className="font-bold text-slate-900 text-sm">Schedule New Flight Turnaround</h3>
              </div>
              <button
                onClick={() => setIsNewModalOpen(false)}
                aria-label="Close schedule flight modal"
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateFlight} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-flight-number" className="block text-slate-700 font-semibold mb-1">Flight Number</label>
                  <input
                    id="new-flight-number"
                    name="flightNumber"
                    type="text"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-mono text-slate-900 focus:outline-none focus:border-sky-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="new-flight-airline" className="block text-slate-700 font-semibold mb-1">Airline</label>
                  <select
                    id="new-flight-airline"
                    name="airlineId"
                    value={airlineId}
                    onChange={(e) => setAirlineId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-sky-500"
                  >
                    {airlines.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-flight-origin" className="block text-slate-700 font-semibold mb-1">Origin</label>
                  <input
                    id="new-flight-origin"
                    name="origin"
                    type="text"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-sky-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="new-flight-destination" className="block text-slate-700 font-semibold mb-1">Destination</label>
                  <input
                    id="new-flight-destination"
                    name="destination"
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-sky-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="new-flight-aircraft" className="block text-slate-700 font-semibold mb-1">Aircraft</label>
                  <select
                    id="new-flight-aircraft"
                    name="aircraftId"
                    value={aircraftId}
                    onChange={(e) => setAircraftId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-sky-500"
                  >
                    {aircraft.map((ac) => (
                      <option key={ac.id} value={ac.id}>
                        {ac.aircraft_type} ({ac.registration})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="new-flight-gate" className="block text-slate-700 font-semibold mb-1">Vacant Gate</label>
                  <select
                    id="new-flight-gate"
                    name="gateId"
                    value={gateId}
                    onChange={(e) => setGateId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-mono text-slate-900 focus:outline-none focus:border-sky-500"
                  >
                    {vacantGates.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.gate_number} ({g.terminal.replace('Terminal ', 'T')})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="new-flight-target" className="block text-slate-700 font-semibold mb-1">Target Preset</label>
                  <select
                    id="new-flight-target"
                    name="targetDurationMinutes"
                    value={targetMins}
                    onChange={(e) => setTargetMins(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-mono text-slate-900 focus:outline-none focus:border-sky-500"
                  >
                    <option value={35}>35m (Regional)</option>
                    <option value={40}>40m (Narrowbody)</option>
                    <option value={65}>65m (Widebody)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1E3A8A] hover:bg-blue-900 text-white font-semibold shadow-sm"
                >
                  Create 10-Stage Turnaround
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
