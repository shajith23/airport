import React, { useState, useEffect } from 'react';
import type { DelayReasonCategory, Flight, Turnaround } from '../../types';
import { X, AlertTriangle } from 'lucide-react';

interface DelayLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  flightNumber: string;
  taskName: string;
  onSaveDelay: (
    delayMinutes: number,
    reason: DelayReasonCategory,
    remarks: string,
    selectedFlightId?: string,
    selectedTaskId?: string
  ) => void;
  flights?: Flight[];
  turnarounds?: Turnaround[];
}

const REASON_CATEGORIES: DelayReasonCategory[] = [
  'Baggage Handling',
  'Passenger Boarding',
  'Cabin Cleaning',
  'Catering Service',
  'Refueling Issue',
  'Technical Maintenance',
  'Ground Staff Shortage',
  'Ground Equipment Malfunction',
  'Documentation & Flight Clearance',
  'Adverse Weather',
  'Air Traffic Control / Gate Congestion',
  'Other',
];

export const DelayLogModal: React.FC<DelayLogModalProps> = ({
  isOpen,
  onClose,
  flightNumber,
  taskName,
  onSaveDelay,
  flights,
  turnarounds,
}) => {
  const selectableFlights = flights?.filter((f) => f.status !== 'DEPARTED') ?? [];
  const [selectedFlightId, setSelectedFlightId] = useState<string>(selectableFlights[0]?.id || '');
  const selectedTurnaround = turnarounds?.find((t) => t.flight_id === selectedFlightId);
  const selectableTasks = selectedTurnaround?.tasks.filter((tk) => tk.status !== 'COMPLETED') ?? [];
  const [selectedTaskId, setSelectedTaskId] = useState<string>(selectableTasks[0]?.id || '');

  const [delayMinutes, setDelayMinutes] = useState<number>(7);
  const [reason, setReason] = useState<DelayReasonCategory>('Ground Staff Shortage');
  const [remarks, setRemarks] = useState<string>('');

  useEffect(() => {
    if (selectableTasks.length > 0 && !selectableTasks.some((t) => t.id === selectedTaskId)) {
      setSelectedTaskId(selectableTasks[0].id);
    }
  }, [selectedFlightId, selectableTasks, selectedTaskId]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveDelay(delayMinutes, reason, remarks, selectedFlightId || undefined, selectedTaskId || undefined);
    setRemarks('');
    onClose();
  };

  const hasSelectors = Boolean(flights && turnarounds && selectableFlights.length > 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/35 backdrop-blur-xs flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-2xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            <h3 className="font-bold text-slate-900 text-sm">Log Operational Turnaround Delay</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close delay log modal"
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {hasSelectors ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="delay-target-flight" className="block text-slate-700 font-semibold mb-1">Target Flight</label>
                <select
                  id="delay-target-flight"
                  name="flightId"
                  value={selectedFlightId}
                  onChange={(e) => setSelectedFlightId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-sky-500"
                >
                  {selectableFlights.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.flight_number} ({f.origin.split(' ')[0]} → {f.destination.split(' ')[0]})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="delay-target-task" className="block text-slate-700 font-semibold mb-1">Affected Operation</label>
                <select
                  id="delay-target-task"
                  name="taskId"
                  value={selectedTaskId}
                  onChange={(e) => setSelectedTaskId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-sky-500"
                >
                  {selectableTasks.map((tk) => (
                    <option key={tk.id} value={tk.id}>
                      #{tk.sequence_order} {tk.task_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 font-mono">
              <p className="text-slate-500">Target Flight: <span className="text-[#1E3A8A] font-bold">{flightNumber}</span></p>
              <p className="text-slate-500 mt-1">Affected Operation: <span className="text-slate-900 font-bold">{taskName}</span></p>
            </div>
          )}

          <div>
            <label htmlFor="delay-duration-mins" className="block text-slate-700 font-semibold mb-1">Delay Duration (Minutes)</label>
            <input
              id="delay-duration-mins"
              name="delayMinutes"
              type="number"
              min={1}
              max={180}
              value={delayMinutes}
              onChange={(e) => setDelayMinutes(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label htmlFor="delay-reason-cat" className="block text-slate-700 font-semibold mb-1">Primary Delay Reason Category</label>
            <select
              id="delay-reason-cat"
              name="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as DelayReasonCategory)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-sky-500"
            >
              {REASON_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="delay-remarks-notes" className="block text-slate-700 font-semibold mb-1">Operational Remarks / Root Cause Notes</label>
            <textarea
              id="delay-remarks-notes"
              name="remarks"
              rows={3}
              placeholder="e.g. Ground handling belt jammed on ramp; shortage of 2 loaders..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:border-sky-500"
              required
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-sm transition-colors inline-flex items-center"
            >
              <AlertTriangle className="w-4 h-4 mr-1.5" /> Record Delay
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
