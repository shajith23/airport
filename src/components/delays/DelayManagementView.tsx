import React, { useState } from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { DelayLogModal } from '../turnaround/DelayLogModal';
import { AlertTriangle, Filter, Plus } from 'lucide-react';
import type { DelayReasonCategory } from '../../types';

export const DelayManagementView: React.FC = () => {
  const { delays, flights, turnarounds, logDelay } = useTurnaround();
  const [selectedCause, setSelectedCause] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredDelays = delays.filter((d) => selectedCause === 'ALL' || d.reason === selectedCause);
  const totalDelayMins = delays.reduce((a, b) => a + b.delay_minutes, 0);

  const causeCounts: Record<string, number> = {};
  delays.forEach((d) => {
    causeCounts[d.reason] = (causeCounts[d.reason] || 0) + d.delay_minutes;
  });
  const primaryCause = Object.entries(causeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

  const handleSaveModalDelay = (
    delayMinutes: number,
    reason: DelayReasonCategory,
    remarks: string,
    selectedFlightId?: string,
    selectedTaskId?: string
  ) => {
    const targetFlight = flights.find((f) => f.id === selectedFlightId) || flights[0];
    if (targetFlight) {
      const targetTA = turnarounds.find((t) => t.flight_id === targetFlight.id);
      const targetTask =
        targetTA?.tasks.find((tk) => tk.id === selectedTaskId) || targetTA?.tasks[0];
      if (targetTask) {
        logDelay(targetFlight.id, targetTask.id, delayMinutes, reason, remarks);
      }
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 pb-12 w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center">
            <AlertTriangle className="w-5 h-5 text-rose-600 mr-2.5" /> Delay Root Cause Management & Operational Log
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit ground handling duration overruns, root cause categories, responsible ground teams, and operational impact.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-all inline-flex items-center self-start md:self-auto"
        >
          <Plus className="w-4 h-4 mr-1.5" /> Record Ground Delay
        </button>
      </div>

      <div className="bg-white border border-[#DBEAFE] rounded-xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80">
        <div className="p-4">
          <span className="text-xs font-medium text-slate-500 block">Total Delay Accumulated</span>
          <span className="text-2xl font-semibold text-rose-600 tabular-nums mt-1 block">{totalDelayMins} mins</span>
        </div>
        <div className="p-4">
          <span className="text-xs font-medium text-slate-500 block">Primary Root Cause</span>
          <span className="text-lg font-semibold text-slate-900 truncate block mt-1">{primaryCause}</span>
        </div>
        <div className="p-4">
          <span className="text-xs font-medium text-slate-500 block">Logged Incidents</span>
          <span className="text-2xl font-semibold text-slate-900 tabular-nums mt-1 block">{delays.length}</span>
        </div>
      </div>

      <div className="flex items-center space-x-2 bg-white border border-[#DBEAFE] p-3 rounded-2xl text-xs overflow-x-auto shadow-2xs">
        <Filter className="w-4 h-4 text-slate-400 ml-1 shrink-0" />
        <span className="text-slate-700 font-semibold shrink-0">Filter Category:</span>
        {['ALL', 'Baggage Handling', 'Ground Staff Shortage', 'Catering Service', 'Technical Maintenance', 'Passenger Boarding'].map(
          (cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCause(cat)}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all shrink-0 ${
                selectedCause === cat ? 'bg-[#1E3A8A] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          )
        )}
      </div>

      <div className="bg-white border border-[#DBEAFE] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-slate-50/90 text-slate-500 font-mono text-[10px] uppercase tracking-wider border-b border-[#DBEAFE]">
              <tr>
                <th className="py-3 px-4">Flight</th>
                <th className="py-3 px-4">Affected Task</th>
                <th className="py-3 px-4">Responsible Team</th>
                <th className="py-3 px-4">Delay Duration</th>
                <th className="py-3 px-4">Primary Cause</th>
                <th className="py-3 px-4">Remarks & Root Cause Notes</th>
                <th className="py-3 px-4">Reported By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDelays.map((del) => (
                <tr key={del.id} className="hover:bg-[#EFF6FF]/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#1E3A8A]">{del.flight_number}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{del.task_name}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-700">{del.team_name}</td>
                  <td className="py-3.5 px-4 font-mono text-rose-600 font-bold text-sm">
                    +{del.delay_minutes} min
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-amber-700">{del.reason}</td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate" title={del.remarks}>
                    {del.remarks}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px]">{del.reported_by_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <DelayLogModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          flightNumber={flights[0]?.flight_number || 'AI-452'}
          taskName="Ground Operations Task"
          onSaveDelay={handleSaveModalDelay}
          flights={flights}
          turnarounds={turnarounds}
        />
      )}
    </div>
  );
};
