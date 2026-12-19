import React, { useState } from 'react';
import { useTurnaround } from '../../context/TurnaroundContext';
import { X, Bell, CheckCheck, Trash2, AlertTriangle, Info, CheckCircle2 } from 'lucide-react';
import { ConfirmModal } from '../common/ConfirmModal';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const { notifications, markNotificationRead, clearAllNotifications } = useTurnaround();
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  if (!isOpen) return null;

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'WARNING':
      case 'CRITICAL':
        return <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />;
      case 'SUCCESS':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />;
      case 'INFO':
      default:
        return <Info className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-0.5" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/30 backdrop-blur-xs flex justify-end" onClick={onClose}>
      <div
        className="w-96 bg-white border-l border-slate-200 h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Bell className="w-4 h-4 text-[#1E3A8A]" />
            <h3 className="font-bold text-slate-900 text-sm">Operational Alerts</h3>
            <span className="bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE] text-xs px-2 py-0.5 rounded-full font-mono font-bold">
              {notifications.length}
            </span>
          </div>
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => notifications.length > 0 && setConfirmClearOpen(true)}
              className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition-colors"
              title="Clear all alerts"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              aria-label="Close alerts drawer"
              className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-slate-50/50">
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-xs">No active operational alerts.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`p-3.5 rounded-xl border text-xs transition-all cursor-pointer ${
                  n.read
                    ? 'bg-slate-50 border-slate-200/70 opacity-65'
                    : 'bg-white border-slate-200 shadow-xs hover:border-sky-300'
                }`}
              >
                <div className="flex items-start space-x-2.5">
                  {getNotifIcon(n.type)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold text-slate-900">{n.title}</h4>
                      <span className="text-[10px] font-mono text-slate-400">
                        {n.created_at.substring(11, 16)}
                      </span>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{n.message}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-3 border-t border-slate-200 bg-white text-center">
          <button
            onClick={() => notifications.forEach((n) => markNotificationRead(n.id))}
            className="text-xs text-[#1E3A8A] hover:text-[#1E3A8A] font-semibold inline-flex items-center"
          >
            <CheckCheck className="w-3.5 h-3.5 mr-1" /> Mark All as Read
          </button>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmClearOpen}
        title="Clear All Alerts?"
        message="This will remove all operational notifications from the alert drawer and archive."
        confirmLabel="Clear All"
        onConfirm={clearAllNotifications}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
