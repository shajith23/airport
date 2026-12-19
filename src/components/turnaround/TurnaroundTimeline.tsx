import React, { useState } from 'react';
import type { TurnaroundTask } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { getCriticalPathTaskIds, getUnmetPrerequisites } from '../../utils/simulation';
import { Play, AlertTriangle, User, Clock, Check, Lock, GitBranch, List, GanttChart } from 'lucide-react';
import { useRole } from '../../context/RoleContext';

interface TurnaroundTimelineProps {
  tasks: TurnaroundTask[];
  targetDurationMinutes: number;
  onStartTask: (taskId: string) => void;
  onCompleteTask: (taskId: string) => void;
  onOpenDelayModal: (taskId: string, taskName: string) => void;
}

export const TurnaroundTimeline: React.FC<TurnaroundTimelineProps> = ({
  tasks,
  targetDurationMinutes,
  onStartTask,
  onCompleteTask,
  onOpenDelayModal,
}) => {
  const { permissions } = useRole();
  const [viewMode, setViewMode] = useState<'LIST' | 'GANTT'>('LIST');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'IN_PROGRESS' | 'NOT_STARTED' | 'COMPLETED' | 'DELAYED'>('ALL');

  const sortedTasks = [...tasks].sort((a, b) => a.sequence_order - b.sequence_order);
  const completedCount = sortedTasks.filter((t) => t.status === 'COMPLETED').length;
  const overallPct = sortedTasks.length > 0 ? Math.round((completedCount / sortedTasks.length) * 100) : 0;

  const criticalIds = getCriticalPathTaskIds(sortedTasks);
  const filteredTasks = sortedTasks.filter((t) => statusFilter === 'ALL' || t.status === statusFilter);

  // Compute start offset in minutes for Gantt bars based on prerequisite chain
  const startOffsets = new Map<string, number>();
  const getOffset = (task: TurnaroundTask): number => {
    if (startOffsets.has(task.id)) return startOffsets.get(task.id)!;
    const prereqs = (task.prerequisite_task_ids || [])
      .map((id) => sortedTasks.find((t) => t.id === id))
      .filter((t): t is TurnaroundTask => Boolean(t));
    const offset =
      prereqs.length === 0
        ? 0
        : Math.max(...prereqs.map((p) => getOffset(p) + p.expected_duration_minutes + p.delay_minutes));
    startOffsets.set(task.id, offset);
    return offset;
  };
  sortedTasks.forEach(getOffset);
  const maxSpan = Math.max(
    targetDurationMinutes,
    ...sortedTasks.map((t) => (startOffsets.get(t.id) || 0) + t.expected_duration_minutes + t.delay_minutes)
  );

  return (
    <div className="bg-white border border-[#DBEAFE] rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)]">
      <div className="p-4 sm:p-5 border-b border-[#DBEAFE] bg-slate-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-slate-900 text-sm">Turnaround Sequence & Critical Path</h3>
            <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE]">
              {completedCount}/{sortedTasks.length} Done ({overallPct}%)
            </span>
            <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 inline-flex items-center gap-1">
              <GitBranch className="w-3 h-3" /> {criticalIds.size} Critical Path Tasks
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            DAG prerequisite enforcement enabled • Critical path tasks highlighted
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Mode Toggle: List vs Gantt */}
          <div className="flex items-center bg-slate-100 border border-[#DBEAFE] rounded-xl p-1 text-[11px]">
            <button
              onClick={() => setViewMode('LIST')}
              className={`px-2.5 py-1 rounded-lg font-semibold inline-flex items-center gap-1 transition-all ${
                viewMode === 'LIST' ? 'bg-white text-[#1E3A8A] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <List className="w-3.5 h-3.5" /> Sequence
            </button>
            <button
              onClick={() => setViewMode('GANTT')}
              className={`px-2.5 py-1 rounded-lg font-semibold inline-flex items-center gap-1 transition-all ${
                viewMode === 'GANTT' ? 'bg-white text-[#1E3A8A] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <GanttChart className="w-3.5 h-3.5" /> Gantt Chart
            </button>
          </div>

          {viewMode === 'LIST' && (
            <div className="flex items-center bg-slate-100 border border-[#DBEAFE] rounded-xl p-1 text-[11px] overflow-x-auto">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'IN_PROGRESS', label: 'Active' },
                  { id: 'NOT_STARTED', label: 'Pending' },
                  { id: 'DELAYED', label: 'Delayed' },
                  { id: 'COMPLETED', label: 'Done' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition-all whitespace-nowrap ${
                    statusFilter === f.id
                      ? 'bg-white text-[#1E3A8A] shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {viewMode === 'GANTT' ? (
        <div className="p-5 space-y-3 overflow-x-auto">
          <div className="min-w-[680px]">
            <div className="flex items-center text-[10px] font-mono text-slate-400 border-b border-slate-200 pb-2 mb-3">
              <div className="w-56 shrink-0 font-bold text-slate-600">TASK & CRITICALITY</div>
              <div className="flex-1 flex justify-between px-1">
                <span>0m</span>
                <span>{Math.round(maxSpan * 0.25)}m</span>
                <span>{Math.round(maxSpan * 0.5)}m</span>
                <span>{Math.round(maxSpan * 0.75)}m</span>
                <span className="font-bold text-[#1E3A8A]">{maxSpan}m</span>
              </div>
            </div>

            <div className="space-y-2.5">
              {sortedTasks.map((task) => {
                const startMin = startOffsets.get(task.id) || 0;
                const durMin = task.expected_duration_minutes + task.delay_minutes;
                const leftPct = (startMin / maxSpan) * 100;
                const widthPct = Math.max(4, (durMin / maxSpan) * 100);
                const isCrit = criticalIds.has(task.id);

                return (
                  <div key={task.id} className="flex items-center gap-3 text-xs">
                    <div className="w-56 shrink-0 flex items-center justify-between gap-2 pr-2">
                      <span className="font-semibold text-slate-800 truncate" title={task.task_name}>
                        #{task.sequence_order} {task.task_name}
                      </span>
                      {isCrit && (
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200 shrink-0">
                          CP
                        </span>
                      )}
                    </div>
                    <div className="flex-1 h-7 bg-slate-100 rounded-lg relative border border-slate-200/70 overflow-hidden">
                      <div
                        className={`absolute top-1 bottom-1 rounded-md flex items-center px-2 text-[10px] font-mono font-bold text-white shadow-2xs transition-all ${
                          task.status === 'COMPLETED'
                            ? 'bg-emerald-500'
                            : task.status === 'DELAYED'
                            ? 'bg-rose-500'
                            : task.status === 'IN_PROGRESS'
                            ? 'bg-[#1E3A8A]'
                            : isCrit
                            ? 'bg-violet-500/80'
                            : 'bg-slate-400/80'
                        }`}
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                        title={`${task.task_name}: ${startMin}m → ${startMin + durMin}m (${durMin}m)`}
                      >
                        <span className="truncate">{durMin}m</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5 relative">
          <div className="space-y-3 relative before:absolute before:left-[31px] before:top-6 before:bottom-6 before:w-px before:bg-slate-200 hidden sm:block" />
          <div className="space-y-3 relative">
          {filteredTasks.map((task) => {
            const isCompleted = task.status === 'COMPLETED';
            const isInProgress = task.status === 'IN_PROGRESS';
            const isDelayed = task.status === 'DELAYED';
            const isCrit = criticalIds.has(task.id);
            const unmetPrereqs = getUnmetPrerequisites(task, sortedTasks);
            const isBlockedByPrereq = !isCompleted && !isInProgress && !isDelayed && unmetPrereqs.length > 0;

            const progressPct = isCompleted
              ? 100
              : isInProgress || isDelayed
              ? Math.min(95, Math.round((task.actual_duration_minutes / task.expected_duration_minutes) * 100))
              : 0;

            return (
              <div
                key={task.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isInProgress
                    ? 'bg-[#EFF6FF]/60 border-[#BFDBFE] shadow-xs'
                    : isDelayed
                    ? 'bg-rose-50/60 border-rose-200'
                    : isCompleted
                    ? 'bg-slate-50/50 border-slate-200/70 opacity-85'
                    : 'bg-white border-[#DBEAFE] hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex items-start space-x-3.5">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono font-bold text-xs shrink-0 border ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : isInProgress
                          ? 'bg-[#EFF6FF] text-[#1E3A8A] border-[#BFDBFE]'
                          : isDelayed
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {isCompleted ? <Check className="w-4 h-4" /> : `#${task.sequence_order}`}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-sm">{task.task_name}</h4>
                        <StatusBadge status={task.status} size="sm" />
                        {isCrit && (
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200">
                            CRITICAL PATH
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-mono mt-1.5 tabular-nums">
                        <span className="flex items-center">
                          <User className="w-3.5 h-3.5 mr-1 text-slate-400" />
                          <strong className="text-slate-800 font-semibold">{task.assigned_staff_name}</strong>
                        </span>
                        <span className="text-slate-300">·</span>
                        <span>{task.team_name}</span>
                        <span className="text-slate-300">·</span>
                        <span className="flex items-center">
                          <Clock className="w-3.5 h-3.5 mr-1 text-slate-400" />
                          Exp <strong className="text-[#1E3A8A] ml-1">{task.expected_duration_minutes}m</strong>
                        </span>
                        {task.actual_duration_minutes > 0 && (
                          <span>
                            Act{' '}
                            <strong className={isDelayed ? 'text-rose-600' : 'text-emerald-700'}>
                              {task.actual_duration_minutes}m
                            </strong>
                          </span>
                        )}
                      </div>

                      {isBlockedByPrereq && (
                        <p className="mt-2 text-[11px] text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 inline-flex items-center gap-1.5">
                          <Lock className="w-3 h-3 text-slate-500" />
                          Waiting on: {unmetPrereqs.map((u) => `#${u.sequence_order} ${u.task_name}`).join(', ')}
                        </p>
                      )}

                      {task.remarks && (
                        <p className="mt-2 text-xs text-amber-800 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
                          {task.remarks}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {permissions.canStartCompleteTasks && !isCompleted && (
                      <>
                        {!isInProgress && !isDelayed && (
                          <button
                            onClick={() => onStartTask(task.id)}
                            disabled={isBlockedByPrereq}
                            className={`px-3.5 py-1.5 rounded-xl font-semibold text-xs shadow-xs transition-all inline-flex items-center ${
                              isBlockedByPrereq
                                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                : 'bg-[#1E3A8A] hover:bg-blue-900 text-white'
                            }`}
                          >
                            {isBlockedByPrereq ? <Lock className="w-3.5 h-3.5 mr-1" /> : <Play className="w-3.5 h-3.5 mr-1" />}
                            Start
                          </button>
                        )}

                        {(isInProgress || isDelayed) && (
                          <button
                            onClick={() => onCompleteTask(task.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition-all inline-flex items-center"
                          >
                            <Check className="w-3.5 h-3.5 mr-1" /> Complete
                          </button>
                        )}
                      </>
                    )}

                    {permissions.canLogDelays && !isCompleted && (
                      <button
                        onClick={() => onOpenDelayModal(task.id, task.task_name)}
                        className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-xs transition-all inline-flex items-center"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Log Delay
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCompleted
                          ? 'bg-emerald-500'
                          : isDelayed
                          ? 'bg-rose-500'
                          : 'bg-[#EFF6FF]0'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {filteredTasks.length === 0 && (
            <p className="py-8 text-center text-xs text-slate-500">
              No tasks match the selected status filter.
            </p>
          )}
          </div>
        </div>
      )}
    </div>
  );
};
