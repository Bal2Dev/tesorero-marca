import React from 'react';

interface OverdueBadgeProps {
  overdueStreak: number;
  missingPeriods?: string[];
  lastPayment?: string | null;
  threshold?: number;
}

export function OverdueBadge({ overdueStreak, missingPeriods, lastPayment, threshold = 4 }: OverdueBadgeProps) {
  if (overdueStreak < threshold) return null;

  const tooltipText = [
    `Racha: ${overdueStreak} meses consecutivos`,
    missingPeriods?.length ? `Periodos: ${missingPeriods.join(', ')}` : '',
    lastPayment ? `Último pago: ${new Date(lastPayment).toLocaleDateString('es-AR')}` : 'Nunca pagó'
  ].filter(Boolean).join('\n');

  return (
    <span
      title={tooltipText}
      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold cursor-help"
      style={{ backgroundColor: '#F9D5D3', color: '#D95C5C' }}
    >
      +{threshold - 1} meses consecutivos
    </span>
  );
}
