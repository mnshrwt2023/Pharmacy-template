import { ChevronLeft, ChevronRight, Download, PackageSearch, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatDate } from '../lib/format';
import type { StockItem, StoreConfig } from '../types';
import { FreshnessBadge } from './FreshnessBadge';

interface StockSectionProps {
  config: StoreConfig;
  items: StockItem[];
}

const AVAILABILITY_FILTERS = ['All', 'In Stock', 'Low Stock', 'Out of Stock'] as const;

function availabilityBadgeClass(status: string): string {
  const lower = status.toLowerCase();
  if (lower.includes('out')) {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  if (lower.includes('low')) {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  return 'bg-emerald-50 text-emerald-700 border-emerald-200';
}

export function StockSection({ config, items }: StockSectionProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [page, setPage] = useState(1);

  const pageSize = config.stock.pageSize && config.stock.pageSize > 0 ? config.stock.pageSize : 25;
  const showHospitalPricing = Boolean(config.stock.showHospitalPricing);

  const counts = useMemo(() => {
    let inStock = 0;
    let lowStock = 0;
    let outOfStock = 0;
    for (const item of items) {
      const lower = item.availability.toLowerCase();
      if (lower.includes('out')) outOfStock += 1;
      else if (lower.includes('low')) lowStock += 1;
      else inStock += 1;
    }
    return { total: items.length, inStock, lowStock, outOfStock };
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'All' && item.availability !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.medicineName.toLowerCase().includes(q) ||
        item.genericSalt.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.manufacturer ?? '').toLowerCase().includes(q)
      );
    });
  }, [items, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  return (
    <section
      id="stock"
      className="content-card interactive-card motion-reveal scroll-mt-24 rounded-2xl p-5 sm:p-7"
    >
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E3EFEA] text-[#1E463A]">
            <PackageSearch className="h-5 w-5 shrink-0" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D96B43]">Current inventory</p>
            <h2 className="mt-0.5 text-2xl text-[#21352f]">Medicine availability</h2>
            <p className="text-xs text-slate-500">
              Showing {filtered.length} of {counts.total} listed medicines ({counts.inStock} in
              stock, {counts.lowStock} low, {counts.outOfStock} out of stock)
            </p>
          </div>
        </div>

        <a
          href={config.stock.csvUrl}
          download="stock.csv"
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:text-sm"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Download CSV</span>
        </a>
      </div>

      <div className="mb-4">
        <FreshnessBadge
          lastUpdated={config.stock.lastUpdated}
          maxAgeDays={config.stock.maxAgeDays}
        />
      </div>

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 md:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search medicine, generic salt, or category..."
            aria-label="Search medicine stock"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by availability">
          {AVAILABILITY_FILTERS.map((filter) => {
            const active = statusFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                aria-pressed={active}
                onClick={() => handleStatusChange(filter)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-[#1E463A] text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 px-4 py-10 text-center text-sm text-slate-500">
          No medicines match your current search or filter.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-lg border border-slate-200 md:block">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">Medicine Name</th>
                  <th className="px-4 py-3">Generic / Salt</th>
                  <th className="px-4 py-3">Category</th>
                  {showHospitalPricing && (
                    <>
                      <th className="px-4 py-3">Manufacturer</th>
                      <th className="px-4 py-3 text-right">PTR</th>
                      <th className="px-4 py-3 text-right">PTC</th>
                      <th className="px-4 py-3 text-right">MRP</th>
                    </>
                  )}
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {visibleItems.map((item, idx) => (
                  <tr
                    key={`${item.medicineName}-${item.genericSalt}-${idx}`}
                    className="hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">{item.medicineName}</td>
                    <td className="px-4 py-3 text-slate-600">{item.genericSalt}</td>
                    <td className="px-4 py-3 text-slate-600">{item.category}</td>
                    {showHospitalPricing && (
                      <>
                        <td className="px-4 py-3 text-slate-600">{item.manufacturer || '—'}</td>
                        <td className="px-4 py-3 text-right text-slate-700">{item.ptr || '—'}</td>
                        <td className="px-4 py-3 text-right text-slate-700">{item.ptc || '—'}</td>
                        <td className="px-4 py-3 text-right text-slate-700">{item.mrp || '—'}</td>
                      </>
                    )}
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${availabilityBadgeClass(
                          item.availability,
                        )}`}
                      >
                        {item.availability}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                      {formatDate(item.updatedDate || config.stock.lastUpdated)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="space-y-2.5 md:hidden">
            {visibleItems.map((item, idx) => (
              <div
                key={`${item.medicineName}-${item.genericSalt}-${idx}`}
                className="rounded-lg border border-slate-200 bg-white p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-slate-900">{item.medicineName}</p>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${availabilityBadgeClass(
                      item.availability,
                    )}`}
                  >
                    {item.availability}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{item.genericSalt}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{item.category}</span>
                  <span>Updated {formatDate(item.updatedDate || config.stock.lastUpdated)}</span>
                </div>
                {showHospitalPricing && (item.manufacturer || item.ptr || item.ptc || item.mrp) && (
                  <p className="mt-2 border-t border-slate-100 pt-2 text-xs text-slate-600">
                    {item.manufacturer ? `${item.manufacturer} · ` : ''}
                    PTR: {item.ptr || '—'} · PTC: {item.ptc || '—'} · MRP: {item.mrp || '—'}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600 sm:text-sm">
              <span>
                Page <strong>{safePage}</strong> of <strong>{totalPages}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
