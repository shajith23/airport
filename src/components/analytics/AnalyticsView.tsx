import React from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { BarChart3, TrendingUp, Award, Clock } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';

export const AnalyticsView: React.FC = () => {
  const { kpis, groundTeams, airlines, flights, turnarounds, delays } = useTurnaround();

  const trendData = [
    { day: 'Mon', target: 40, actual: 38, otd: 94 },
    { day: 'Tue', target: 40, actual: 41, otd: 89 },
    { day: 'Wed', target: 40, actual: 39, otd: 92 },
    { day: 'Thu', target: 40, actual: 44, otd: 84 },
    { day: 'Fri', target: 40, actual: 42, otd: 88 },
    { day: 'Sat', target: 40, actual: 37, otd: 96 },
    { day: 'Sun (Today)', target: 40, actual: kpis.average_turnaround_time_mins, otd: kpis.on_time_departure_pct },
  ];

  const teamPerformanceData = groundTeams.map((t) => ({
    name: t.category,
    completed: t.completed_tasks_today,
    delayed: t.delayed_tasks_today,
  }));

  const airlineBreakdownData = airlines.map((airline) => {
    const airlineFlights = flights.filter((f) => f.airline_id === airline.id);
    const airlineTurnarounds = turnarounds.filter((ta) =>
      airlineFlights.some((f) => f.turnaround_id === ta.id)
    );
    const avgActual =
      airlineTurnarounds.length > 0
        ? Math.round(
            airlineTurnarounds.reduce((acc, t) => acc + t.actual_duration_minutes, 0) /
              airlineTurnarounds.length
          )
        : 0;
    const totalDelay = delays
      .filter((d) => airlineFlights.some((f) => f.id === d.flight_id))
      .reduce((acc, d) => acc + d.delay_minutes, 0);

    return {
      name: airline.code,
      avgTurnaround: avgActual,
      delayMins: totalDelay,
      flights: airlineFlights.length,
    };
  });

  return (
    <div className="p-4 sm:p-6 space-y-6 pb-12 w-full">
      <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <h2 className="text-base font-bold text-slate-900 flex items-center">
          <BarChart3 className="w-5 h-5 text-[#1E3A8A] mr-2.5" /> Airport Ground Operations Performance Analytics
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Data-driven insights for turnaround time optimization, delay root cause analysis, and team efficiency benchmarking.
        </p>
      </div>

      <div className="bg-white border border-[#DBEAFE] rounded-xl grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200/80 tabular-nums">
        <div className="p-4">
          <span className="text-xs font-medium text-slate-500">On-Time Departure Rate</span>
          <p className="text-2xl font-semibold text-slate-900 mt-1.5">{kpis.on_time_departure_pct}%</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Benchmark: 90.0%</p>
        </div>

        <div className="p-4">
          <span className="text-xs font-medium text-slate-500">Average Turnaround Time</span>
          <p className="text-2xl font-semibold text-slate-900 mt-1.5">{kpis.average_turnaround_time_mins} mins</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Standard: 40 mins</p>
        </div>

        <div className="p-4">
          <span className="text-xs font-medium text-slate-500">Average Ground Delay</span>
          <p className="text-2xl font-semibold text-rose-600 mt-1.5">{kpis.average_delay_mins} mins</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Per delayed incident</p>
        </div>

        <div className="p-4">
          <span className="text-xs font-medium text-slate-500">Overall Ops Efficiency</span>
          <p className="text-2xl font-semibold text-blue-600 mt-1.5">{kpis.operations_efficiency_pct}%</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Weighted OCC index</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)]">
          <h3 className="font-bold text-slate-900 text-sm mb-1 flex items-center">
            <Clock className="w-4 h-4 text-[#1E3A8A] mr-2" /> Weekly Average Turnaround Time Trend (Mins)
          </h3>
          <p className="text-xs text-slate-500 mb-4">Comparison of target duration (40m) against actual turnaround duration.</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="actualTurnaroundGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E3A8A" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#1E3A8A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#cbd5e1" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis stroke="#cbd5e1" tick={{ fontSize: 11, fill: '#64748b' }} domain={[30, 50]} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '10px', fontSize: '12px', color: '#0f172a', boxShadow: '0 4px 12px rgba(15,23,42,0.06)' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area type="monotone" dataKey="target" stroke="#94a3b8" strokeDasharray="5 5" fill="none" name="Target (40m)" strokeWidth={1.75} />
                <Area type="monotone" dataKey="actual" stroke="#1E3A8A" fill="url(#actualTurnaroundGrad)" strokeWidth={2.5} name="Actual Turnaround" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)]">
          <h3 className="font-bold text-slate-900 text-sm mb-1 flex items-center">
            <Award className="w-4 h-4 text-emerald-600 mr-2" /> Ground Team Task Completion & Delay Load
          </h3>
          <p className="text-xs text-slate-500 mb-4">Completed tasks vs delayed incidents by ground team category today.</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis stroke="#94a3b8" tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '12px', color: '#0f172a', boxShadow: '0 4px 16px rgba(15,23,42,0.08)' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="completed" fill="#059669" name="Completed Tasks" radius={[6, 6, 0, 0]} />
                <Bar dataKey="delayed" fill="#e11d48" name="Delayed Incidents" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Live Airline Performance Comparison */}
      <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)]">
        <h3 className="font-bold text-slate-900 text-sm mb-1 flex items-center">
          <TrendingUp className="w-4 h-4 text-indigo-600 mr-2" /> Live Airline Turnaround & Delay Comparison
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Computed live from active flights, turnaround durations, and logged delay incidents by carrier.
        </p>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={airlineBreakdownData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11, fill: '#475569' }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 11, fill: '#475569' }} />
              <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '12px', color: '#0f172a', boxShadow: '0 4px 16px rgba(15,23,42,0.08)' }} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="avgTurnaround" fill="#1E3A8A" name="Avg Turnaround (m)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="delayMins" fill="#EA580C" name="Total Delay (m)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
