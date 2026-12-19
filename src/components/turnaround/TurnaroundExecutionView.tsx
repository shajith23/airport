import React, { useState, useEffect } from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { CountdownTimer } from '../common/CountdownTimer';
import { StatusBadge } from '../common/StatusBadge';
import { TurnaroundTimeline } from './TurnaroundTimeline';
import { DelayLogModal } from './DelayLogModal';
import { predictTurnaroundForecast } from '../../utils/simulation';
import { ArrowLeft, RotateCcw, Plane, Sparkles, FlaskConical, ArrowRightLeft } from 'lucide-react';
import type { DelayReasonCategory } from '../../types';

interface TurnaroundExecutionViewProps {
  turnaroundId?: string;
  onBack: () => void;
}

export const TurnaroundExecutionView: React.FC<TurnaroundExecutionViewProps> = ({
  turnaroundId,
  onBack,
}) => {
  const {
    turnarounds,
    flights,
    airlines,
    gates,
    aircraft,
    conditions,
    startTask,
    completeTask,
    logDelay,
    reassignGate,
  } = useTurnaround();

  const [activeTaId, setActiveTaId] = useState<string>(turnaroundId || turnarounds[0]?.id || '');
  const [gateNotice, setGateNotice] = useState<string | null>(null);

  useEffect(() => {
    if (turnaroundId) {
      setActiveTaId(turnaroundId);
    }
  }, [turnaroundId]);

  const turnaround = turnarounds.find((t) => t.id === activeTaId) || turnarounds[0];
  const flight = flights.find((f) => f.turnaround_id === turnaround?.id);
  const airline = airlines.find((a) => a.id === flight?.airline_id);
  const gate = gates.find((g) => g.id === flight?.gate_id);
  const ac = aircraft.find((a) => a.id === flight?.aircraft_id);

  const [selectedTaskForDelay, setSelectedTaskForDelay] = useState<{ id: string; name: string } | null>(null);

  if (!turnaround || !flight) {
    return (
      <div className="p-8 text-center text-slate-500">
        <p>Turnaround record not found.</p>
        <button onClick={onBack} className="mt-4 text-[#1E3A8A] underline">
          Back
        </button>
      </div>
    );
  }

  const forecast = predictTurnaroundForecast(turnaround, flight, conditions);
  const vacantGates = gates.filter((g) => g.status === 'VACANT');

  const handleSaveDelay = (delayMinutes: number, reason: DelayReasonCategory, remarks: string) => {
    if (selectedTaskForDelay) {
      logDelay(flight.id, selectedTaskForDelay.id, delayMinutes, reason, remarks);
    }
  };

  const handleSimulateDisruption = () => {
    const target =
      turnaround.tasks.find((t) => t.status === 'IN_PROGRESS') ||
      turnaround.tasks.find((t) => t.status !== 'COMPLETED');
    if (target) {
      logDelay(
        flight.id,
        target.id,
        12,
        'Ground Equipment Malfunction',
        'Simulated ramp equipment delay (+12m) for ETD impact test.',
        true
      );
    }
  };

  const handleGateChange = (newGateId: string) => {
    if (!newGateId || newGateId === flight.gate_id) return;
    const res = reassignGate(flight.id, newGateId);
    if (!res.ok && res.reason) {
      setGateNotice(res.reason);
      setTimeout(() => setGateNotice(null), 4000);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 pb-12 w-full">
      {/* Top Bar + Quick Flight Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 shadow-2xs transition-colors self-start"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Dashboard
        </button>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {turnarounds.map((ta) => {
            const fl = flights.find((f) => f.turnaround_id === ta.id);
            if (!fl) return null;
            const isSelected = ta.id === turnaround.id;
            return (
              <button
                key={ta.id}
                onClick={() => setActiveTaId(ta.id)}
                className={`px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all whitespace-nowrap inline-flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:text-[#1E3A8A] hover:border-[#BFDBFE]'
                }`}
              >
                <Plane className="w-3 h-3" />
                {fl.flight_number}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto">
          {turnaround.status !== 'COMPLETED' && (
            <button
              onClick={handleSimulateDisruption}
              className="inline-flex items-center text-xs font-semibold text-white bg-[#EA580C] hover:bg-orange-700 px-3.5 py-1.5 rounded-xl shadow-xs transition-colors"
              title="Simulate a +12m ramp disruption on the active task"
            >
              <FlaskConical className="w-3.5 h-3.5 mr-1.5" /> Simulate +12m Delay
            </button>
          )}
          <StatusBadge status={turnaround.status} size="lg" />
        </div>
      </div>

      {/* Flight & Turnaround Summary Card */}
      <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#DBEAFE] pb-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#1E3A8A] shrink-0">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold font-mono text-slate-900">{flight.flight_number}</h1>
                <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                  {airline?.name} ({airline?.code})
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-1">
                {flight.origin} → {flight.destination} • {ac?.aircraft_type} ({ac?.registration})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <div className="bg-slate-50 px-3.5 py-2 rounded-xl border border-[#DBEAFE]">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Docked Gate</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-emerald-700 font-bold text-sm">
                  Gate {gate?.gate_number} · {gate?.terminal}
                </span>
                {flight.status !== 'DEPARTED' && vacantGates.length > 0 && (
                  <select
                    id="turnaround-reassign-gate"
                    name="reassignGate"
                    aria-label="Reassign gate"
                    value=""
                    onChange={(e) => handleGateChange(e.target.value)}
                    className="text-[11px] bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-slate-700 cursor-pointer"
                  >
                    <option value="">Move Gate...</option>
                    {vacantGates.map((vg) => (
                      <option key={vg.id} value={vg.id}>
                        {vg.gate_number} ({vg.terminal})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div className="bg-slate-50 px-3.5 py-2.5 rounded-xl border border-[#DBEAFE]">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Target Window</span>
              <span className="text-[#1E3A8A] font-bold text-sm">{turnaround.target_duration_minutes} Mins</span>
            </div>
          </div>
        </div>

        {gateNotice && (
          <div className="mt-3 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4" /> {gateNotice}
          </div>
        )}

        {/* Predictive ETD & Confidence Strip */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs tabular-nums">
          <div className="bg-indigo-50/70 border border-indigo-200/80 rounded-xl p-3">
            <span className="text-[10px] text-indigo-700 font-bold uppercase flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Predicted ETD
            </span>
            <span className="text-base font-bold text-slate-900 block mt-1">
              {forecast.predictedEtd.substring(11, 16)} UTC
            </span>
          </div>
          <div className="bg-slate-50 border border-[#DBEAFE] rounded-xl p-3">
            <span className="text-[10px] text-slate-500 uppercase block">On-Time Confidence</span>
            <span
              className={`text-base font-bold block mt-1 ${
                forecast.onTimeConfidencePct >= 80
                  ? 'text-emerald-700'
                  : forecast.onTimeConfidencePct >= 55
                  ? 'text-amber-700'
                  : 'text-rose-700'
              }`}
            >
              {forecast.onTimeConfidencePct}%
            </span>
          </div>
          <div className="bg-slate-50 border border-[#DBEAFE] rounded-xl p-3">
            <span className="text-[10px] text-slate-500 uppercase block">Est. Remaining</span>
            <span className="text-base font-bold text-slate-900 block mt-1">{forecast.remainingMins} mins</span>
          </div>
          <div className="bg-slate-50 border border-[#DBEAFE] rounded-xl p-3">
            <span className="text-[10px] text-slate-500 uppercase block">Projected Variance</span>
            <span
              className={`text-base font-bold block mt-1 ${
                forecast.predictedOverrunMins > 0 ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {forecast.predictedOverrunMins > 0 ? `+${forecast.predictedOverrunMins}m overrun` : 'On Target'}
            </span>
          </div>
        </div>

        <div className="mt-4">
          <CountdownTimer turnaround={turnaround} />
        </div>
      </div>

      {/* Turnaround Sequence & Gantt Timeline */}
      <TurnaroundTimeline
        tasks={turnaround.tasks}
        targetDurationMinutes={turnaround.target_duration_minutes}
        onStartTask={(taskId) => startTask(turnaround.id, taskId)}
        onCompleteTask={(taskId) => completeTask(turnaround.id, taskId)}
        onOpenDelayModal={(taskId, taskName) => setSelectedTaskForDelay({ id: taskId, name: taskName })}
      />

      {selectedTaskForDelay && (
        <DelayLogModal
          isOpen={!!selectedTaskForDelay}
          onClose={() => setSelectedTaskForDelay(null)}
          flightNumber={flight.flight_number}
          taskName={selectedTaskForDelay.name}
          onSaveDelay={handleSaveDelay}
        />
      )}
    </div>
  );
};
