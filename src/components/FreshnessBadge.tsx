import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { formatDateTime, getDaysSince } from '../lib/format';

interface FreshnessBadgeProps {
  lastUpdated: string;
  maxAgeDays: number;
}

export function FreshnessBadge({ lastUpdated, maxAgeDays }: FreshnessBadgeProps) {
  const daysSince = getDaysSince(lastUpdated);
  const isOverdue = daysSince !== null && daysSince > maxAgeDays;

  const ageLabel =
    daysSince === null
      ? 'Date unknown'
      : daysSince === 0
        ? 'Updated today'
        : daysSince === 1
          ? '1 day ago'
          : `${daysSince} days ago`;

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium sm:text-sm ${
        isOverdue
          ? 'border-amber-300 bg-amber-50 text-amber-900'
          : 'border-emerald-200 bg-emerald-50 text-emerald-900'
      }`}
    >
      {isOverdue ? (
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
      )}
      <span>
        Stock updated: <strong>{formatDateTime(lastUpdated)}</strong>
      </span>
      <span className={isOverdue ? 'text-amber-700' : 'text-emerald-700'}>
        ({ageLabel}
        {isOverdue ? ` — overdue > ${maxAgeDays} days` : ''})
      </span>
    </div>
  );
}
