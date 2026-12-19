import React, { useState } from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { Settings, Zap, RotateCcw, Database, Plus } from 'lucide-react';
import { ConfirmModal } from '../common/ConfirmModal';

export const SettingsView: React.FC = () => {
  const {
    isSimulating,
    simSpeed,
    toggleSimulating,
    setSimSpeed,
    resetSimulationData,
    airlines,
    gates,
    aircraft,
    addGate,
    addAircraft,
  } = useTurnaround();

  const [newGateNum, setNewGateNum] = useState('');
  const [newGateTerm, setNewGateTerm] = useState('Terminal 3');

  const [newReg, setNewReg] = useState('');
  const [newAcType, setNewAcType] = useState('Airbus A320neo');
  const [newAcAirline, setNewAcAirline] = useState(airlines[0]?.id || 'air-1');
  const [newAcCap, setNewAcCap] = useState(186);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleAddGate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGateNum.trim()) return;
    addGate(newGateNum.trim(), newGateTerm);
    setNewGateNum('');
  };

  const handleAddAircraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReg.trim()) return;
    addAircraft(newReg.trim(), newAcType, newAcAirline, newAcCap);
    setNewReg('');
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 pb-12 w-full">
      <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <h2 className="text-base font-bold text-slate-900 flex items-center">
          <Settings className="w-5 h-5 text-blue-600 mr-2.5" /> System Configuration & Turnaround Simulation Controls
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure real-time clock acceleration speed, manage airport master data, and reset demo states.
        </p>
      </div>

      <div className="bg-white border border-[#DBEAFE] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)] space-y-4">
        <h3 className="font-bold text-slate-900 text-sm flex items-center">
          <Zap className="w-4 h-4 text-amber-500 mr-2" /> Turnaround Engine Simulation Parameters
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
          <div className="bg-slate-50 p-4 rounded-xl border border-[#DBEAFE] flex flex-col justify-between">
            <div>
              <span className="text-slate-500 text-[10px] block">Tick Engine Status</span>
              <span className={`font-bold text-base ${isSimulating ? 'text-emerald-600' : 'text-rose-600'}`}>
                {isSimulating ? 'ACTIVE (RUNNING)' : 'PAUSED'}
              </span>
            </div>
            <button
              onClick={toggleSimulating}
              className={`mt-3 w-full py-2 rounded-xl font-bold text-xs transition-colors ${
                isSimulating ? 'bg-rose-600 hover:bg-rose-700 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isSimulating ? 'Pause Engine' : 'Resume Engine'}
            </button>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-[#DBEAFE] flex flex-col justify-between">
            <div>
              <span className="text-slate-500 text-[10px] block">Clock Speed Multiplier</span>
              <span className="font-bold text-blue-600 text-base">{simSpeed}x Real-time</span>
            </div>
            <div className="flex space-x-2 mt-3">
              {[1, 5, 10].map((speed) => (
                <button
                  key={speed}
                  onClick={() => setSimSpeed(speed)}
                  className={`flex-1 py-1.5 rounded-lg font-bold transition-colors ${
                    simSpeed === speed ? 'bg-slate-900 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-[#DBEAFE] flex flex-col justify-between">
            <div>
              <span className="text-slate-500 text-[10px] block">Reset Prototype Data</span>
              <span className="text-slate-600 text-xs">Restore initial flight schedules and ground tasks.</span>
            </div>
            <button
              onClick={() => setConfirmResetOpen(true)}
              className="mt-3 w-full py-2 rounded-xl bg-white hover:bg-rose-50 text-slate-700 hover:text-rose-700 border border-slate-200 hover:border-rose-200 font-bold transition-colors inline-flex items-center justify-center"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Reset Demo Data
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
          <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center">
            <Database className="w-4 h-4 text-blue-600 mr-2" /> Registered Airlines ({airlines.length})
          </h4>
          <div className="space-y-2 text-xs font-mono">
            {airlines.map((a) => (
              <div key={a.id} className="bg-slate-50 p-2.5 rounded-xl border border-[#DBEAFE] flex items-center justify-between">
                <span className="text-slate-800 font-bold">{a.name} ({a.code})</span>
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: a.color }} />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col justify-between gap-4">
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center">
              <Database className="w-4 h-4 text-emerald-600 mr-2" /> Terminal Gates ({gates.length})
            </h4>
            <div className="space-y-2 text-xs font-mono max-h-60 overflow-y-auto pr-1">
              {gates.map((g) => (
                <div key={g.id} className="bg-slate-50 p-2.5 rounded-xl border border-[#DBEAFE] flex justify-between">
                  <span className="text-slate-800 font-bold">Gate {g.gate_number}</span>
                  <span className="text-emerald-700 font-semibold">{g.terminal}</span>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddGate} className="pt-3 border-t border-slate-100 flex flex-wrap gap-2 text-xs">
            <input
              id="settings-new-gate-number"
              name="gateNumber"
              aria-label="New Gate Number"
              type="text"
              placeholder="Gate (e.g. D02)"
              value={newGateNum}
              onChange={(e) => setNewGateNum(e.target.value)}
              className="w-24 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono text-slate-900"
              required
            />
            <select
              id="settings-new-gate-terminal"
              name="gateTerminal"
              aria-label="New Gate Terminal"
              value={newGateTerm}
              onChange={(e) => setNewGateTerm(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-800"
            >
              <option value="Terminal 1">Terminal 1</option>
              <option value="Terminal 2">Terminal 2</option>
              <option value="Terminal 3">Terminal 3</option>
            </select>
            <button
              type="submit"
              aria-label="Add Terminal Gate"
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold inline-flex items-center"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] flex flex-col justify-between gap-4">
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center">
              <Database className="w-4 h-4 text-violet-600 mr-2" /> Aircraft Fleet ({aircraft.length})
            </h4>
            <div className="space-y-2 text-xs font-mono max-h-60 overflow-y-auto pr-1">
              {aircraft.map((ac) => (
                <div key={ac.id} className="bg-slate-50 p-2.5 rounded-xl border border-[#DBEAFE] flex justify-between">
                  <span className="text-slate-800 font-bold">{ac.aircraft_type}</span>
                  <span className="text-slate-500">{ac.registration}</span>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddAircraft} className="pt-3 border-t border-slate-100 space-y-2 text-xs">
            <div className="flex flex-wrap gap-2">
              <input
                id="settings-new-ac-reg"
                name="registration"
                aria-label="Aircraft Registration"
                type="text"
                placeholder="Reg (e.g. VT-BA1)"
                value={newReg}
                onChange={(e) => setNewReg(e.target.value)}
                className="w-28 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono text-slate-900"
                required
              />
              <input
                id="settings-new-ac-model"
                name="aircraftType"
                aria-label="Aircraft Model"
                type="text"
                placeholder="Model"
                value={newAcType}
                onChange={(e) => setNewAcType(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900"
                required
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                id="settings-new-ac-airline"
                name="airlineId"
                aria-label="Aircraft Airline"
                value={newAcAirline}
                onChange={(e) => setNewAcAirline(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-800"
              >
                {airlines.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
              <input
                id="settings-new-ac-capacity"
                name="passengerCapacity"
                aria-label="Passenger Capacity"
                type="number"
                min={50}
                max={550}
                value={newAcCap}
                onChange={(e) => setNewAcCap(Number(e.target.value))}
                className="w-20 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 font-mono text-slate-900"
                required
              />
              <button
                type="submit"
                aria-label="Add Aircraft to Fleet"
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold inline-flex items-center"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmResetOpen}
        title="Reset Simulation Data?"
        message="This will restore all flights, turnarounds, gates, fleet, delays, and alerts back to the initial baseline."
        confirmLabel="Reset Data"
        onConfirm={resetSimulationData}
        onCancel={() => setConfirmResetOpen(false)}
      />
    </div>
  );
};
