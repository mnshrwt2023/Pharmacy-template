import { BadgeCheck, Clock } from 'lucide-react';
import { formatDate } from '../lib/format';
import type { Pharmacist } from '../types';

interface PharmacistCardProps {
  pharmacists: Pharmacist[];
}

export function PharmacistCard({ pharmacists }: PharmacistCardProps) {
  return (
    <section
      id="pharmacist"
      className="content-card interactive-card motion-reveal scroll-mt-24 rounded-2xl p-5 sm:p-7"
    >
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E3EFEA] text-[#1E463A]">
          <BadgeCheck className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D96B43]">Qualified supervision</p>
          <h2 className="mt-0.5 text-2xl text-[#21352f]">
            Registered pharmacist{pharmacists.length > 1 ? 's' : ''}
          </h2>
        </div>
      </div>

      <div className={`grid gap-5 ${pharmacists.length > 1 ? 'md:grid-cols-2' : ''}`}>
        {pharmacists.map((pharmacist) => (
          <article
            key={pharmacist.registrationNumber}
            className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-start"
          >
            <div className="h-36 w-28 shrink-0 overflow-hidden rounded-lg border border-slate-300 bg-slate-200">
              <img
                src={pharmacist.photoUrl}
                alt={`Recent photograph of ${pharmacist.name}`}
                width="112"
                height="144"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-2 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-slate-900">{pharmacist.name}</h3>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                  {pharmacist.status}
                </span>
              </div>

              <dl className="space-y-1.5 text-slate-700">
                <div>
                  <dt className="inline text-xs font-medium uppercase tracking-wide text-slate-500">
                    Registration No:{' '}
                  </dt>
                  <dd className="inline font-semibold text-slate-900">
                    {pharmacist.registrationNumber}
                  </dd>
                </div>
                <div>
                  <dt className="inline text-xs font-medium uppercase tracking-wide text-slate-500">
                    Council:{' '}
                  </dt>
                  <dd className="inline">{pharmacist.council}</dd>
                </div>
                {pharmacist.validUntil && (
                  <div>
                    <dt className="inline text-xs font-medium uppercase tracking-wide text-slate-500">
                      Valid Until:{' '}
                    </dt>
                    <dd className="inline font-medium">{formatDate(pharmacist.validUntil)}</dd>
                  </div>
                )}
                {pharmacist.dutyHours && (
                  <div className="flex items-center gap-1.5 pt-1 text-slate-600">
                    <Clock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <span>{pharmacist.dutyHours}</span>
                  </div>
                )}
              </dl>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
