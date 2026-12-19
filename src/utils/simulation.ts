import type { Turnaround, TurnaroundRiskStatus, TurnaroundTask, Flight, AirportConditions } from '../types';

export function formatDurationMMSS(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function calculateTurnaroundRisk(turnaround: Turnaround): TurnaroundRiskStatus {
  if (turnaround.status === 'COMPLETED') return 'COMPLETED';

  const totalDelayMinutes = turnaround.tasks.reduce((sum, task) => sum + task.delay_minutes, 0);
  const hasDelayedTasks = turnaround.tasks.some((t) => t.status === 'DELAYED');

  const elapsedMins = turnaround.actual_duration_minutes;
  const targetMins = turnaround.target_duration_minutes;

  if (elapsedMins > targetMins || totalDelayMinutes > 10) {
    return 'DELAYED';
  }

  if (hasDelayedTasks || elapsedMins >= targetMins - 5 || totalDelayMinutes > 0) {
    return 'AT_RISK';
  }

  return 'ON_TRACK';
}

export function calculateProgressPercentage(turnaround: Turnaround): number {
  if (turnaround.status === 'COMPLETED') return 100;
  if (!turnaround.tasks || turnaround.tasks.length === 0) return 0;

  const completedCount = turnaround.tasks.filter((t) => t.status === 'COMPLETED').length;
  const totalCount = turnaround.tasks.length;
  return Math.min(100, Math.round((completedCount / totalCount) * 100));
}

export function getUnmetPrerequisites(task: TurnaroundTask, allTasks: TurnaroundTask[]): TurnaroundTask[] {
  if (!task.prerequisite_task_ids || task.prerequisite_task_ids.length === 0) {
    return [];
  }
  return task.prerequisite_task_ids
    .map((id) => allTasks.find((t) => t.id === id))
    .filter((t): t is TurnaroundTask => Boolean(t && t.status !== 'COMPLETED'));
}

export function getCriticalPathTaskIds(tasks: TurnaroundTask[]): Set<string> {
  if (tasks.length === 0) return new Set();
  // Longest dependency chain by expected_duration_minutes + delay_minutes
  const memo = new Map<string, { weight: number; path: string[] }>();

  const dfs = (task: TurnaroundTask): { weight: number; path: string[] } => {
    if (memo.has(task.id)) return memo.get(task.id)!;
    const ownWeight = task.expected_duration_minutes + task.delay_minutes;
    const prereqs = (task.prerequisite_task_ids || [])
      .map((id) => tasks.find((t) => t.id === id))
      .filter((t): t is TurnaroundTask => Boolean(t));

    if (prereqs.length === 0) {
      const res = { weight: ownWeight, path: [task.id] };
      memo.set(task.id, res);
      return res;
    }

    let bestPrev = { weight: 0, path: [] as string[] };
    for (const p of prereqs) {
      const candidate = dfs(p);
      if (candidate.weight > bestPrev.weight) {
        bestPrev = candidate;
      }
    }
    const res = { weight: bestPrev.weight + ownWeight, path: [...bestPrev.path, task.id] };
    memo.set(task.id, res);
    return res;
  };

  let overallBest = { weight: 0, path: [] as string[] };
  for (const t of tasks) {
    const res = dfs(t);
    if (res.weight > overallBest.weight) {
      overallBest = res;
    }
  }
  return new Set(overallBest.path);
}

export interface TurnaroundForecast {
  remainingMins: number;
  projectedTotalMins: number;
  predictedOverrunMins: number;
  predictedEtd: string;
  onTimeConfidencePct: number;
}

export function predictTurnaroundForecast(
  turnaround: Turnaround,
  flight: Flight,
  conditions?: AirportConditions
): TurnaroundForecast {
  const remainingTasks = turnaround.tasks.filter((t) => t.status !== 'COMPLETED');
  const remainingMins = remainingTasks.reduce((sum, t) => {
    const rem = Math.max(0, t.expected_duration_minutes - t.actual_duration_minutes);
    return sum + rem + t.delay_minutes;
  }, 0);

  const weatherBuffer =
    conditions && conditions.weather !== 'CLEAR'
      ? conditions.weather === 'FOG' || conditions.weather === 'CROSSWIND'
        ? 6
        : 4
      : 0;
  const atcBuffer =
    conditions?.atc_status === 'GROUND_DELAY'
      ? 15
      : conditions?.atc_status === 'SLOT_RESTRICTED'
      ? 8
      : 0;

  // Account for parallel execution with a 0.65 concurrency factor + weather/ATC buffer
  const effectiveRemaining = Math.round(remainingMins * 0.65) + (turnaround.status === 'COMPLETED' ? 0 : weatherBuffer + atcBuffer);
  const projectedTotalMins = Math.round(turnaround.actual_duration_minutes + effectiveRemaining);
  const predictedOverrunMins = Math.max(0, projectedTotalMins - turnaround.target_duration_minutes);

  const etdDate = new Date(flight.scheduled_departure);
  etdDate.setMinutes(etdDate.getMinutes() + predictedOverrunMins);

  const delayCount = turnaround.tasks.filter((t) => t.status === 'DELAYED').length;
  const rawConfidence = 96 - predictedOverrunMins * 3 - delayCount * 8 - (weatherBuffer > 0 ? 5 : 0) - (atcBuffer > 0 ? 8 : 0);
  const onTimeConfidencePct =
    turnaround.status === 'COMPLETED' ? 100 : Math.max(15, Math.min(99, rawConfidence));

  return {
    remainingMins: effectiveRemaining,
    projectedTotalMins,
    predictedOverrunMins,
    predictedEtd: etdDate.toISOString(),
    onTimeConfidencePct,
  };
}
