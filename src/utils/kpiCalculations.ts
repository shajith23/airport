import type { Flight, Turnaround, SystemKPIs, DelayRecord } from '../types';

export function calculateSystemKPIs(
  flights: Flight[],
  turnarounds: Turnaround[],
  delays: DelayRecord[]
): SystemKPIs {
  const todaysFlightsCount = flights.length;
  
  const activeTurnarounds = turnarounds.filter(
    (t) => t.status === 'ON_TRACK' || t.status === 'AT_RISK' || t.status === 'DELAYED'
  );
  const activeTurnaroundsCount = activeTurnarounds.length;

  const completedTurnarounds = turnarounds.filter((t) => t.status === 'COMPLETED');
  const completedTurnaroundsCount = completedTurnarounds.length;

  const delayedTurnarounds = turnarounds.filter(
    (t) => t.status === 'DELAYED' || t.tasks.some((tk) => tk.status === 'DELAYED')
  );
  const delayedFlightsCount = delayedTurnarounds.length;

  const totalCompletedOrActive = turnarounds.length;
  const onTimeCount = totalCompletedOrActive - delayedFlightsCount;
  const onTimeDeparturePct = totalCompletedOrActive > 0
    ? Math.round((onTimeCount / totalCompletedOrActive) * 1000) / 10
    : 100;

  const totalCompletedMins = completedTurnarounds.reduce(
    (acc, curr) => acc + curr.actual_duration_minutes,
    0
  );
  const avgTurnaroundTimeMins = completedTurnaroundsCount > 0
    ? Math.round(totalCompletedMins / completedTurnaroundsCount)
    : 42;

  const totalDelayMins = delays.reduce((acc, curr) => acc + curr.delay_minutes, 0);
  const avgDelayMins = delays.length > 0
    ? Math.round((totalDelayMins / delays.length) * 10) / 10
    : 0;

  const allTasks = turnarounds.flatMap((t) => t.tasks);
  const completedTasks = allTasks.filter((t) => t.status === 'COMPLETED').length;
  const delayedTasks = allTasks.filter((t) => t.status === 'DELAYED').length;
  const taskSuccessRate = allTasks.length > 0
    ? ((completedTasks) / (allTasks.length - delayedTasks + 1)) * 100
    : 90;

  const efficiencyPct = Math.min(
    100,
    Math.max(
      60,
      Math.round((0.5 * onTimeDeparturePct + 0.3 * taskSuccessRate + 0.2 * 92) * 10) / 10
    )
  );

  return {
    todays_flights_count: todaysFlightsCount,
    active_turnarounds_count: activeTurnaroundsCount,
    completed_turnarounds_count: completedTurnaroundsCount,
    delayed_flights_count: delayedFlightsCount,
    on_time_departure_pct: onTimeDeparturePct,
    average_turnaround_time_mins: avgTurnaroundTimeMins,
    average_delay_mins: avgDelayMins,
    operations_efficiency_pct: efficiencyPct,
  };
}
