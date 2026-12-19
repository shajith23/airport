import React from 'react';
import type { Turnaround } from '../../types';
import { formatDurationMMSS } from '../../utils/simulation';
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface CountdownTimerProps {
  turnaround: Turnaround;
  compact?: boolean;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ turnaround, compact = false }) => {
  const targetSeconds = turnaround.target_duration_minutes * 60;
  const elapsedSeconds = Math.round(turnaround.actual_duration_minutes * 60);

  const isOverrun = elapsedSeconds > targetSeconds;
  const overrunMins = isOverrun ? Math.ceil((elapsedSeconds - targetSeconds) / 60) : 0;
  const progressPct = Math.min(100, Math.round((elapsedSeconds / targetSeconds) * 100));

  if (compact) {
    return (
      <div className="space-y-1.5 min-w-[140px]">
        <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
          <span className={isOverrun ? 'text-rose-600 font-semibold' : 'text-slate-900 font-semibold'}>
            {formatDurationMMSS(elapsedSeconds)}
          </span>
          <span className="text-slate-400">/ {turnaround.target_duration_minutes}m</span>
          {isOverrun && (
            <span className="text-rose-600 font-semibold text-[10px]">+{overrunMins}m</span>
          )}
        </div>
        <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              turnaround.status === 'COMPLETED'
                ? 'bg-emerald-500'
                : isOverrun
                ? 'bg-rose-500'
                : turnaround.status === 'AT_RISK'
                ? 'bg-amber-500'
                : 'bg-blue-600'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50/70 border border-[#DBEAFE] rounded-xl p-4">
      <div className="flex items-center justify-between border-b border-[#DBEAFE] pb-3 mb-3">
        <div className="flex items-center gap-2">
          <Clock className={`w-4 h-4 ${isOverrun ? 'text-rose-600' : 'text-slate-600'}`} />
          <span className="font-semibold text-slate-900 text-xs">Turnaround Clock</span>
        </div>
        <div>
          {turnaround.status === 'COMPLETED' ? (
            <span className="inline-flex items-center text-[11px] text-emerald-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Complete
            </span>
          ) : isOverrun ? (
            <span className="inline-flex items-center text-[11px] text-rose-700 font-semibold">
              <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Overrun (+{overrunMins}m)
            </span>
          ) : (
            <span className="text-[11px] text-slate-500 font-medium">On schedule</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center font-mono tabular-nums">
        <div className="bg-white p-2 sm:p-2.5 rounded-lg border border-[#DBEAFE]">
          <p className="text-[10px] text-slate-400 uppercase mb-0.5">Target</p>
          <p className="text-base sm:text-lg font-semibold text-slate-900">{turnaround.target_duration_minutes}:00</p>
        </div>
        <div className="bg-white p-2 sm:p-2.5 rounded-lg border border-[#DBEAFE]">
          <p className="text-[10px] text-slate-400 uppercase mb-0.5">Elapsed</p>
          <p className={`text-base sm:text-lg font-semibold ${isOverrun ? 'text-rose-600' : 'text-slate-900'}`}>
            {formatDurationMMSS(elapsedSeconds)}
          </p>
        </div>
        <div className="bg-white p-2 sm:p-2.5 rounded-lg border border-[#DBEAFE]">
          <p className="text-[10px] text-slate-400 uppercase mb-0.5">Consumed</p>
          <p className="text-base sm:text-lg font-semibold text-blue-600">{progressPct}%</p>
        </div>
      </div>

      <div className="mt-3">
        <div className="w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isOverrun
                ? 'bg-rose-500'
                : turnaround.status === 'AT_RISK'
                ? 'bg-amber-500'
                : 'bg-blue-600'
            }`}
            style={{ width: `${Math.min(100, progressPct)}%` }}
          />
        </div>
      </div>
    </div>
  );
};
