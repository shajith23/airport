import React from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { Users, ShieldAlert, CheckCircle2, Clock, UserPlus } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';

export const GroundTeamsView: React.FC = () => {
  const { groundTeams, dispatchReserveCrew } = useTurnaround();

  return (
    <div className="p-4 sm:p-6 space-y-6 pb-12 w-full">
      <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <h2 className="text-base font-bold text-slate-900 flex items-center">
          <Users className="w-5 h-5 text-[#1E3A8A] mr-2.5" /> Ground Handling Teams Roster & Resource Allocation
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Monitor team deployment, staff counts, shift schedules, active turnaround workload, and utilization rates.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {groundTeams.map((team) => {
          const utilizationPct = Math.min(100, Math.round(((team.active_tasks_count * 3) / team.staff_count) * 100));

          return (
            <div key={team.id} className="bg-white border border-[#DBEAFE] hover:border-slate-300 rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)] flex flex-col justify-between transition-all">
              <div>
                <div className="flex items-center justify-between border-b border-[#DBEAFE] pb-3.5 mb-3.5">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{team.team_name}</h3>
                    <span className="text-[10px] font-mono text-slate-500">Category: {team.category}</span>
                  </div>
                  <StatusBadge status={team.status} size="sm" />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono mb-4">
                  <div className="bg-slate-50 p-3 rounded-xl border border-[#DBEAFE]">
                    <span className="text-[10px] text-slate-500 block">Staff Count</span>
                    <span className="font-bold text-slate-900 text-sm">{team.staff_count} Personnel</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-[#DBEAFE]">
                    <span className="text-[10px] text-slate-500 block">Current Shift</span>
                    <span className="font-bold text-[#1E3A8A] text-sm">{team.shift}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs font-mono text-slate-700">
                  <div className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-xl border border-slate-200/70">
                    <span className="flex items-center text-amber-700 font-medium">
                      <Clock className="w-3.5 h-3.5 mr-1.5" /> Active Operations:
                    </span>
                    <span className="font-bold text-slate-900">{team.active_tasks_count} Tasks</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-xl border border-slate-200/70">
                    <span className="flex items-center text-emerald-700 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Completed Today:
                    </span>
                    <span className="font-bold text-slate-900">{team.completed_tasks_today} Turnarounds</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-xl border border-slate-200/70">
                    <span className="flex items-center text-rose-700 font-medium">
                      <ShieldAlert className="w-3.5 h-3.5 mr-1.5" /> Delayed Tasks Today:
                    </span>
                    <span className="font-bold text-slate-900">{team.delayed_tasks_today} Delays</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#DBEAFE]">
                <div className="flex justify-between text-xs font-mono mb-1.5">
                  <span className="text-slate-500">Team Workload Utilization</span>
                  <span className="font-bold text-[#1E3A8A]">{utilizationPct}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-[#DBEAFE]">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      utilizationPct > 80 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${utilizationPct}%` }}
                  />
                </div>

                {(team.active_tasks_count > 0 || team.delayed_tasks_today > 0) && (
                  <button
                    onClick={() => dispatchReserveCrew(team.id)}
                    className="mt-3 w-full py-2 rounded-xl bg-[#EFF6FF] hover:bg-[#1E3A8A] text-[#1E3A8A] hover:text-white border border-[#BFDBFE] hover:border-sky-600 font-semibold text-xs transition-all inline-flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Dispatch +2 Reserve Crew
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
