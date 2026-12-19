import React, { useState } from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { FileSpreadsheet, Printer, Download, ShieldCheck } from 'lucide-react';

export const ReportsView: React.FC = () => {
  const { kpis, flights, turnarounds, delays, groundTeams, airlines, auditLogs, showToast } = useTurnaround();
  const [reportType, setReportType] = useState<'DAILY' | 'MONTHLY'>('DAILY');

  const handlePrint = () => {
    window.print();
  };

  const escapeCsv = (val: string | number) => {
    const str = String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const handleExportCSV = () => {
    const rows = [
      'Flight Number,Airline,Status,Target Turnaround (min),Actual Turnaround (min),Delay Minutes,Delay Reason',
    ];

    turnarounds.forEach((t) => {
      const flight = flights.find((f) => f.turnaround_id === t.id);
      const airline = airlines.find((a) => a.id === flight?.airline_id);
      const delay = delays.find((d) => d.flight_id === flight?.id);
      rows.push(
        [
          escapeCsv(flight?.flight_number || 'N/A'),
          escapeCsv(airline?.name || 'Unknown'),
          escapeCsv(t.status),
          t.target_duration_minutes,
          t.actual_duration_minutes,
          delay?.delay_minutes || 0,
          escapeCsv(delay?.reason || 'None'),
        ].join(',')
      );
    });

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Airport_Ops_Report_${reportType}_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${reportType.toLowerCase()} operations CSV`, 'success');
  };

  const handleExportAuditCSV = () => {
    const rows = ['Timestamp (UTC),Actor Role,Action,Flight,Details'];
    auditLogs.forEach((log) => {
      rows.push(
        [
          escapeCsv(log.timestamp),
          escapeCsv(log.actor_role),
          escapeCsv(log.action),
          escapeCsv(log.flight_number),
          escapeCsv(log.details),
        ].join(',')
      );
    });

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `BA_AREO_Audit_Trail_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${auditLogs.length} audit log events to CSV`, 'success');
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 pb-12 w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] no-print">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center">
            <FileSpreadsheet className="w-5 h-5 text-[#1E3A8A] mr-2.5" /> Executive Operational Reports & Viva Documentation
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate print-formatted and exportable daily/monthly airport ground turnaround performance digests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-slate-100 p-1 rounded-xl border border-[#DBEAFE] text-xs flex">
            <button
              onClick={() => setReportType('DAILY')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                reportType === 'DAILY' ? 'bg-white text-[#1E3A8A] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Daily Operations Report
            </button>
            <button
              onClick={() => setReportType('MONTHLY')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                reportType === 'MONTHLY' ? 'bg-white text-[#1E3A8A] shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Monthly Digest
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-semibold text-xs rounded-xl transition-colors inline-flex items-center"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" /> Ops CSV
          </button>

          <button
            onClick={handleExportAuditCSV}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 font-semibold text-xs rounded-xl transition-colors inline-flex items-center"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" /> Audit CSV
          </button>

          <button
            onClick={handlePrint}
            className="px-3.5 py-2 bg-[#1E3A8A] hover:bg-blue-900 text-white font-semibold text-xs rounded-xl shadow-xs transition-colors inline-flex items-center"
          >
            <Printer className="w-3.5 h-3.5 mr-1.5" /> Print Report
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#DBEAFE] rounded-2xl p-4 sm:p-8 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)] text-slate-900 font-sans print:border-none print:shadow-none print:p-0">
        <div className="border-b border-slate-200 pb-6 mb-6 flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-2 text-[#1E3A8A] font-mono text-xs font-semibold mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>AIRPORT OPERATIONS CONTROL CENTER (OCC)</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {reportType === 'DAILY' ? 'Daily Flight Turnaround Operations Report' : 'Monthly Operational Efficiency Digest'}
            </h1>
            <p className="text-xs text-slate-500 mt-1 font-mono">
              Academic Project: Flight Turnaround & Ground Operations Management System • Date: {new Date().toLocaleDateString()}
            </p>
          </div>
          <div className="text-right font-mono text-xs text-slate-500">
            <p className="font-bold text-slate-800">CLASSIFICATION: ACADEMIC</p>
            <p>Generated by BA AREO Engine</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8 font-mono tabular-nums">
          <div className="bg-slate-50 p-4 rounded-xl border border-[#DBEAFE]">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Total Scheduled Flights</span>
            <span className="text-xl font-bold text-slate-900">{kpis.todays_flights_count} Flights</span>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-[#DBEAFE]">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">On-Time Departure Rate</span>
            <span className="text-xl font-bold text-emerald-600">{kpis.on_time_departure_pct}%</span>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-[#DBEAFE]">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Average Turnaround Time</span>
            <span className="text-xl font-bold text-[#1E3A8A]">{kpis.average_turnaround_time_mins} Minutes</span>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-[#DBEAFE]">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Total Ground Delay</span>
            <span className="text-xl font-bold text-rose-600">{delays.reduce((a, b) => a + b.delay_minutes, 0)} Minutes</span>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-sm font-bold text-slate-800 mb-3 font-mono uppercase tracking-wider">
            1. Flight Turnaround Performance Ledger
          </h3>
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-slate-50 text-slate-500 font-mono text-[11px] uppercase border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Flight</th>
                  <th className="py-2.5 px-3">Target</th>
                  <th className="py-2.5 px-3">Actual</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Delay Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {turnarounds.map((t) => {
                  const flight = flights.find((f) => f.turnaround_id === t.id);
                  const delay = delays.find((d) => d.flight_id === flight?.id);

                  return (
                    <tr key={t.id}>
                      <td className="py-2.5 px-3 font-bold text-[#1E3A8A]">{flight?.flight_number}</td>
                      <td className="py-2.5 px-3">{t.target_duration_minutes}m</td>
                      <td className="py-2.5 px-3">{t.actual_duration_minutes}m</td>
                      <td className="py-2.5 px-3">{t.status}</td>
                      <td className="py-2.5 px-3 text-slate-600 font-sans">{delay ? `${delay.reason} (+${delay.delay_minutes}m)` : 'None'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-800 mb-3 font-mono uppercase tracking-wider">
            2. Ground Handling Team Resource Utilization
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
            {groundTeams.map((team) => (
              <div key={team.id} className="bg-slate-50 p-3 rounded-xl border border-[#DBEAFE]">
                <p className="font-bold text-slate-900">{team.team_name}</p>
                <p className="text-slate-500 text-[11px] mt-1">Staff: {team.staff_count} | Done: {team.completed_tasks_today}</p>
                <p className="text-emerald-700 font-semibold text-[11px]">Shift: {team.shift}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <h3 className="text-sm font-bold text-slate-800 mb-3 font-mono uppercase tracking-wider">
            3. Operational Audit Trail ({auditLogs.length} Events)
          </h3>
          <div className="border border-slate-200 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-slate-50 text-slate-500 font-mono text-[10px] uppercase border-b border-slate-200 sticky top-0">
                <tr>
                  <th className="py-2 px-3">Time (UTC)</th>
                  <th className="py-2 px-3">Actor</th>
                  <th className="py-2 px-3">Action</th>
                  <th className="py-2 px-3">Flight</th>
                  <th className="py-2 px-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {auditLogs.slice(0, 20).map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 px-3 text-slate-500">{log.timestamp.substring(11, 19)}</td>
                    <td className="py-2 px-3 text-slate-800 font-sans font-medium">{log.actor_role}</td>
                    <td className="py-2 px-3 text-[#1E3A8A] font-semibold">{log.action}</td>
                    <td className="py-2 px-3 font-bold text-slate-900">{log.flight_number}</td>
                    <td className="py-2 px-3 text-slate-600 font-sans">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row justify-between gap-4 text-xs text-slate-500 font-mono">
          <div>
            <p className="font-bold text-slate-800">Prepared by: BBA Aviation Project Student</p>
            <p>Topic: Flight Turnaround & Ground Operations Efficiency</p>
          </div>
          <div className="text-right">
            <p className="font-bold text-slate-800">Approved by: Academic Viva Evaluator</p>
            <p>Signature: __________________________</p>
          </div>
        </div>
      </div>
    </div>
  );
};
