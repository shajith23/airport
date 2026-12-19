import React from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { StatusBadge } from '../common/StatusBadge';
import { CountdownTimer } from '../common/CountdownTimer';
import { AirlineBadge } from '../common/AirlineBadge';
import { ArrowLeft, Plane, MapPin, Users, Clock, RotateCcw, ArrowRight, Luggage } from 'lucide-react';

interface FlightDetailViewProps {
  flightId: string;
  onBack: () => void;
  onNavigateToTurnaround: (turnaroundId: string) => void;
}

export const FlightDetailView: React.FC<FlightDetailViewProps> = ({
  flightId,
  onBack,
  onNavigateToTurnaround,
}) => {
  const { flights, turnarounds, airlines, aircraft, gates } = useTurnaround();
  const flight = flights.find((f) => f.id === flightId);

  if (!flight) {
    return (
      <div className="p-8 text-center text-slate-500">
        <p>Flight not found.</p>
        <button onClick={onBack} className="mt-4 text-[#1E3A8A] underline">
          Back to flights
        </button>
      </div>
    );
  }

  const airline = airlines.find((a) => a.id === flight.airline_id);
  const ac = aircraft.find((a) => a.id === flight.aircraft_id);
  const gate = gates.find((g) => g.id === flight.gate_id);
  const turnaround = turnarounds.find((t) => t.id === flight.turnaround_id);
  const capacity = ac?.passenger_capacity || 180;
  const bookedPax = Math.round(capacity * 0.89);
  const boardedPax =
    flight.status === 'DEPARTED'
      ? bookedPax
      : flight.status === 'BOARDING'
      ? Math.round(bookedPax * 0.72)
      : Math.round(bookedPax * 0.35);
  const checkedBags = Math.round(bookedPax * 1.15);

  return (
    <div className="p-4 sm:p-6 space-y-6 pb-12 w-full">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Flight Master
        </button>
        {turnaround && (
          <button
            onClick={() => onNavigateToTurnaround(turnaround.id)}
            className="inline-flex items-center text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-blue-900 px-4 py-2 rounded-xl shadow-sm transition-colors"
          >
            Open Interactive Turnaround Engine <ArrowRight className="w-4 h-4 ml-1.5" />
          </button>
        )}
      </div>

      <div className="bg-white border border-[#DBEAFE] rounded-2xl p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#DBEAFE] pb-5">
          <div className="flex items-center space-x-4">
            <AirlineBadge airline={airline} />
            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold font-mono text-slate-900">{flight.flight_number}</h1>
                <StatusBadge status={flight.status} size="lg" />
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-2">
                <span>{airline?.name}</span>
                <span>·</span>
                <span className="font-mono text-slate-700">
                  {flight.origin.split(' ')[0]} ✈ {flight.destination.split(' ')[0]}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 font-mono text-xs text-right">
            <div className="bg-slate-50 p-3 rounded-xl border border-[#DBEAFE]">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Assigned Gate</span>
              <span className="text-emerald-700 font-bold text-sm">Gate {gate?.gate_number} ({gate?.terminal})</span>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-[#DBEAFE]">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Target Turnaround</span>
              <span className="text-[#1E3A8A] font-bold text-sm">{turnaround?.target_duration_minutes} Minutes</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mt-5 font-mono text-xs">
          <div className="flex items-center space-x-3 bg-slate-50 p-3.5 rounded-xl border border-[#DBEAFE]">
            <Plane className="w-4 h-4 text-[#1E3A8A] shrink-0" />
            <div>
              <span className="text-[10px] text-slate-500 block">Aircraft Model</span>
              <span className="font-semibold text-slate-900">{ac?.aircraft_type}</span>
            </div>
          </div>
          <div className="flex items-center space-x-3 bg-slate-50 p-3.5 rounded-xl border border-[#DBEAFE]">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-500 block">Registration</span>
              <span className="font-semibold text-slate-900">{ac?.registration}</span>
            </div>
          </div>
          <div className="flex items-center space-x-3 bg-slate-50 p-3.5 rounded-xl border border-[#DBEAFE]">
            <Users className="w-4 h-4 text-violet-600 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-500 block">Passenger Load</span>
              <span className="font-semibold text-slate-900">
                {boardedPax}/{bookedPax} ({capacity} cap)
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-3 bg-slate-50 p-3.5 rounded-xl border border-[#DBEAFE]">
            <Luggage className="w-4 h-4 text-blue-600 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-500 block">Checked Baggage</span>
              <span className="font-semibold text-slate-900">{checkedBags} Bags</span>
            </div>
          </div>
          <div className="flex items-center space-x-3 bg-slate-50 p-3.5 rounded-xl border border-[#DBEAFE]">
            <Clock className="w-4 h-4 text-amber-600 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-500 block">Schedule</span>
              <span className="font-semibold text-slate-900">
                Arr {flight.arrival_time.substring(11, 16)} | Dep {flight.scheduled_departure.substring(11, 16)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {turnaround && <CountdownTimer turnaround={turnaround} />}

      {turnaround && (
        <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between border-b border-[#DBEAFE] pb-3.5 mb-4">
            <div className="flex items-center space-x-2">
              <RotateCcw className="w-5 h-5 text-[#1E3A8A]" />
              <h3 className="font-bold text-slate-900 text-sm">Turnaround Tasks Status Matrix</h3>
            </div>
            <span className="text-xs font-mono font-semibold text-slate-500">
              {turnaround.tasks.filter((t) => t.status === 'COMPLETED').length} / {turnaround.tasks.length} Completed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {turnaround.tasks.map((task) => (
              <div
                key={task.id}
                className="bg-slate-50/70 p-3.5 rounded-xl border border-[#DBEAFE] flex items-center justify-between text-xs"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono font-bold text-[#1E3A8A]">#{task.sequence_order}</span>
                    <h4 className="font-semibold text-slate-900">{task.task_name}</h4>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                    Team: {task.team_name} • Exp: {task.expected_duration_minutes}m
                  </p>
                </div>
                <StatusBadge status={task.status} size="sm" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
