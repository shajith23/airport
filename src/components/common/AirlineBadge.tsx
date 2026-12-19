import React from 'react';
import type { Airline } from '../../types';

interface AirlineBadgeProps {
  airline?: Airline;
}

export const AirlineBadge: React.FC<AirlineBadgeProps> = ({ airline }) => {
  const color = airline?.color || '#2563eb';
  const code = airline?.code || 'BA';

  return (
    <span
      className="inline-flex items-center justify-center w-7 h-7 rounded-lg font-mono text-[10px] font-bold tracking-tight shrink-0 border"
      style={{
        backgroundColor: `${color}12`,
        borderColor: `${color}30`,
        color,
      }}
      title={airline?.name}
    >
      {code}
    </span>
  );
};
