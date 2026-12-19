import React, { useState } from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { Bell, AlertTriangle, CheckCircle2, Info, CheckCheck, Trash2 } from 'lucide-react';
import { ConfirmModal } from '../common/ConfirmModal';

export const NotificationsView: React.FC = () => {
  const { notifications, markNotificationRead, clearAllNotifications } = useTurnaround();
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'WARNING':
      case 'CRITICAL':
        return <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />;
      case 'SUCCESS':
        return <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />;
      case 'INFO':
      default:
        return <Info className="w-5 h-5 text-[#1E3A8A] shrink-0" />;
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 pb-12 w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center">
            <Bell className="w-5 h-5 text-[#1E3A8A] mr-2.5" /> Operational Notifications & Alert Archive
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log of real-time turnaround alerts, task state updates, and duration overrun warnings.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => notifications.forEach((n) => markNotificationRead(n.id))}
            className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl border border-slate-200 transition-colors inline-flex items-center"
          >
            <CheckCheck className="w-4 h-4 mr-1.5 text-[#1E3A8A]" /> Mark All Read
          </button>
          <button
            onClick={() => notifications.length > 0 && setConfirmClearOpen(true)}
            className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold text-xs rounded-xl transition-colors inline-flex items-center"
          >
            <Trash2 className="w-4 h-4 mr-1.5" /> Clear All
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#DBEAFE] rounded-2xl p-5 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_18px_rgba(15,23,42,0.03)] space-y-3">
        {notifications.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-semibold">No operational alerts logged.</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`p-4 rounded-xl border transition-all cursor-pointer ${
                n.read
                  ? 'bg-slate-50/70 border-slate-200/70 opacity-65'
                  : 'bg-white border-slate-200 hover:border-sky-300 shadow-2xs'
              }`}
            >
              <div className="flex items-start space-x-3">
                {getNotifIcon(n.type)}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-slate-900 text-sm">{n.title}</h4>
                    <span className="text-xs font-mono text-slate-400">{n.created_at.substring(11, 19)}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        isOpen={confirmClearOpen}
        title="Clear All Alerts?"
        message="This will permanently clear all operational alerts from the archive."
        confirmLabel="Clear All"
        onConfirm={clearAllNotifications}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
