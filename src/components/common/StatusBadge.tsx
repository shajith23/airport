import React from 'react';
import type { TurnaroundRiskStatus, FlightStatus, TaskStatus } from '../../types';

interface StatusBadgeProps {
  status: TurnaroundRiskStatus | FlightStatus | TaskStatus | string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const getStyle = (st: string) => {
    switch (st.toUpperCase()) {
      case 'ON_TRACK':
      case 'ON TRACK':
      case 'COMPLETED':
      case 'DEPARTED':
      case 'AVAILABLE':
        return {
          pill: 'bg-emerald-50/80 text-emerald-700 border-emerald-200/80',
          dot: 'bg-emerald-500',
        };
      case 'AT_RISK':
      case 'AT RISK':
      case 'BOARDING':
      case 'IN_PROGRESS':
      case 'IN PROGRESS':
      case 'BUSY':
        return {
          pill: 'bg-amber-50/80 text-amber-700 border-amber-200/80',
          dot: 'bg-amber-500',
        };
      case 'DELAYED':
      case 'BLOCKED':
      case 'CRITICAL':
        return {
          pill: 'bg-rose-50/80 text-rose-700 border-rose-200/80',
          dot: 'bg-rose-500',
        };
      case 'IN_TURNAROUND':
        return {
          pill: 'bg-blue-50/80 text-blue-700 border-blue-200/80',
          dot: 'bg-blue-600',
        };
      case 'NOT_STARTED':
      case 'NOT STARTED':
      case 'ARRIVED':
      case 'VACANT':
      default:
        return {
          pill: 'bg-slate-100 text-slate-600 border-slate-200',
          dot: 'bg-slate-400',
        };
    }
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-0.5 text-[11px]',
    lg: 'px-3 py-1 text-xs',
  };

  const { pill, dot } = getStyle(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium capitalize whitespace-nowrap ${sizeClasses[size]} ${pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {status.replace(/_/g, ' ').toLowerCase()}
    </span>
  );
};
