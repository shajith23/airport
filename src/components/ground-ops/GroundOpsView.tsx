import React, { useState } from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { StatusBadge } from '../common/StatusBadge';
import { Luggage, Sparkles, Utensils, Fuel, Wrench, Users, Boxes, Play, Check, ClipboardCheck, Smartphone, LayoutGrid } from 'lucide-react';
import { useRole } from '../../context/RoleContext';

export const GroundOpsView: React.FC = () => {
  const { turnarounds, flights, gates, startTask, completeTask } = useTurnaround();
  const { permissions, role } = useRole();
  const [crewMobileMode, setCrewMobileMode] = useState(role === 'STAFF');

  const categories = [
    { id: 'Baggage', label: 'Baggage Handling', icon: Luggage, color: 'text-[#1E3A8A]' },
    { id: 'Cabin', label: 'Cabin Cleaning & Sanitation', icon: Sparkles, color: 'text-emerald-600' },
    { id: 'Catering', label: 'Catering Uplift Services', icon: Utensils, color: 'text-amber-600' },
    { id: 'Fuel', label: 'Aircraft Refueling', icon: Fuel, color: 'text-rose-600' },
    { id: 'Technical', label: 'Line Maintenance & Tech Check', icon: Wrench, color: 'text-indigo-600' },
    { id: 'Passenger', label: 'Passenger Gate & Boarding', icon: Users, color: 'text-violet-600' },
    { id: 'Operations', label: 'Flight Docs & Pushback Ops', icon: ClipboardCheck, color: 'text-cyan-600' },
  ];

  const activeCrewTasks = turnarounds.flatMap((ta) => {
    const flight = flights.find((f) => f.turnaround_id === ta.id);
    const gate = gates.find((g) => g.id === flight?.gate_id);
    return ta.tasks
      .filter((t) => t.status !== 'COMPLETED')
      .map((t) => ({
        ...t,
        flightNumber: flight?.flight_number || 'AI-452',
        gateNumber: gate?.gate_number || 'A12',
        turnaroundId: ta.id,
      }));
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 pb-12 w-full">
      <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center">
            <Boxes className="w-5 h-5 text-[#1E3A8A] mr-2.5" /> Ground Handling Operations Command Grid
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time ramp execution across all 7 ground disciplines, plus a touch-friendly Crew Mobile view.
          </p>
        </div>

        <div className="flex items-center bg-slate-100 border border-[#DBEAFE] rounded-xl p-1 text-xs self-start sm:self-auto">
          <button
            onClick={() => setCrewMobileMode(false)}
            className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 transition-all ${
              !crewMobileMode ? 'bg-white text-[#1E3A8A] shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" /> Command Grid
          </button>
          <button
            onClick={() => setCrewMobileMode(true)}
            className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 transition-all ${
              crewMobileMode ? 'bg-white text-[#1E3A8A] shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" /> Crew Mobile
          </button>
        </div>
      </div>

      {crewMobileMode ? (
        <div className="max-w-md mx-auto space-y-3">
          <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-2xl p-4 text-xs text-sky-900 font-medium flex items-center justify-between">
            <span>Ramp Crew Dispatch Queue</span>
            <span className="font-mono font-bold">{activeCrewTasks.length} Open Tasks</span>
          </div>
          {activeCrewTasks.map((t) => (
            <div key={t.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-mono">
                  <span className="font-bold text-sm text-[#1E3A8A]">{t.flightNumber}</span>
                  <span className="text-xs px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                    Gate {t.gateNumber}
                  </span>
                </div>
                <StatusBadge status={t.status} size="sm" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{t.task_name}</h4>
                <p className="text-xs text-slate-500 mt-0.5 font-mono">
                  {t.assigned_staff_name} • Target {t.expected_duration_minutes}m
                </p>
              </div>
              {permissions.canStartCompleteTasks && (
                <div className="pt-1">
                  {t.status === 'NOT_STARTED' ? (
                    <button
                      onClick={() => startTask(t.turnaroundId, t.id)}
                      className="w-full py-2.5 rounded-xl bg-[#1E3A8A] hover:bg-blue-900 text-white font-bold text-xs inline-flex items-center justify-center shadow-xs"
                    >
                      <Play className="w-4 h-4 mr-1.5" /> Tap to Start Task
                    </button>
                  ) : (
                    <button
                      onClick={() => completeTask(t.turnaroundId, t.id)}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center justify-center shadow-xs"
                    >
                      <Check className="w-4 h-4 mr-1.5" /> Tap to Mark Complete
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => {
            const Icon = cat.icon;

            const categoryTasks = turnarounds.flatMap((ta) => {
              const flight = flights.find((f) => f.turnaround_id === ta.id);
              return ta.tasks
                .filter((t) => t.category === cat.id)
                .map((t) => ({ ...t, flightNumber: flight?.flight_number || 'AI-452', turnaroundId: ta.id }));
            });

            return (
              <div key={cat.id} className="bg-white border border-[#DBEAFE] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)] flex flex-col">
                <div className="p-4 bg-slate-50/80 border-b border-[#DBEAFE] flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <Icon className={`w-4 h-4 ${cat.color}`} />
                    <h3 className="font-bold text-slate-900 text-sm">{cat.label}</h3>
                  </div>
                  <span className="text-[11px] font-mono font-semibold bg-white border border-slate-200 px-2.5 py-0.5 rounded-full text-slate-700">
                    {categoryTasks.filter((t) => t.status === 'IN_PROGRESS').length} Active
                  </span>
                </div>

                <div className="p-4 flex-1 space-y-2.5 overflow-y-auto max-h-96">
                  {categoryTasks.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">No tasks active in this category.</p>
                  ) : (
                    categoryTasks.map((t) => (
                      <div key={t.id} className="bg-slate-50/70 p-3.5 rounded-xl border border-[#DBEAFE] hover:border-slate-300 transition-colors">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono font-bold text-[#1E3A8A] text-xs">{t.flightNumber}</span>
                          <StatusBadge status={t.status} size="sm" />
                        </div>
                        <h4 className="font-semibold text-slate-900 text-xs">{t.task_name}</h4>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                          <span>Staff: {t.assigned_staff_name}</span>
                          <span>Exp: {t.expected_duration_minutes}m</span>
                        </div>

                        {permissions.canStartCompleteTasks && t.status !== 'COMPLETED' && (
                          <div className="mt-2.5 pt-2 border-t border-slate-200/70 flex justify-end">
                            {t.status === 'NOT_STARTED' ? (
                              <button
                                onClick={() => startTask(t.turnaroundId, t.id)}
                                className="px-2.5 py-1 rounded-lg bg-[#1E3A8A] hover:bg-blue-900 text-white font-semibold text-[11px] transition-colors inline-flex items-center"
                              >
                                <Play className="w-3 h-3 mr-1" /> Start
                              </button>
                            ) : (
                              <button
                                onClick={() => completeTask(t.turnaroundId, t.id)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] transition-colors inline-flex items-center"
                              >
                                <Check className="w-3 h-3 mr-1" /> Complete
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
