import { History } from 'lucide-react';
import { formatDateTime } from '../lib/format';
import type { UpdateLogEntry } from '../types';

interface AuditLogProps {
  entries: UpdateLogEntry[];
}

export function AuditLog({ entries }: AuditLogProps) {
  return (
    <section
      id="updates"
      className="content-card interactive-card motion-reveal scroll-mt-24 rounded-2xl p-5 sm:p-7"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E3EFEA] text-[#1E463A]">
          <History className="h-5 w-5 shrink-0" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D96B43]">Transparency trail</p>
          <h2 className="mt-0.5 text-2xl text-[#21352f]">Stock update log</h2>
        </div>
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">No update log entries recorded yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th className="px-4 py-2.5">Date &amp; Time</th>
                <th className="px-4 py-2.5">Items</th>
                <th className="px-4 py-2.5">Updated By</th>
                <th className="px-4 py-2.5">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {entries.map((entry, idx) => (
                <tr key={`${entry.date}-${idx}`}>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-900">
                    {formatDateTime(entry.date)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                    {entry.itemCount}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {entry.updatedBy || 'Store Admin'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{entry.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
