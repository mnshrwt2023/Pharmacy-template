import { Building2, Clock, Mail, MapPin, Phone, User } from 'lucide-react';
import { formatDate } from '../lib/format';
import type { StoreConfig } from '../types';

interface StoreCardProps {
  config: StoreConfig;
}

export function StoreCard({ config }: StoreCardProps) {
  const { store, licenseHolder, drugLicenses } = config;

  return (
    <section
      id="licences"
      className="content-card interactive-card motion-reveal scroll-mt-24 rounded-2xl p-5 sm:p-7"
    >
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E3EFEA] text-[#1E463A]">
          <Building2 className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D96B43]">Legal profile</p>
          <h2 className="mt-0.5 text-2xl text-[#21352f]">Store &amp; licence details</h2>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <dl className="space-y-4 text-sm">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Registered Firm / Store Name
            </dt>
            <dd className="mt-0.5 text-base font-semibold text-slate-900">{store.firmName}</dd>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Licensed Premises Address
              </dt>
              <dd className="mt-0.5 text-slate-700">{store.premisesAddress}</dd>
            </div>
          </div>

          {store.timings && (
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Operating Hours
                </dt>
                <dd className="mt-0.5 text-slate-700">{store.timings}</dd>
              </div>
            </div>
          )}

          {(store.phone || store.email) && (
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-slate-700">
              {store.phone && (
                <a
                  href={`tel:${store.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 hover:underline"
                >
                  <Phone className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>{store.phone}</span>
                </a>
              )}
              {store.email && (
                <a
                  href={`mailto:${store.email}`}
                  className="inline-flex items-center gap-1.5 hover:underline"
                >
                  <Mail className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>{store.email}</span>
                </a>
              )}
            </div>
          )}
        </dl>

        <dl className="space-y-4 text-sm">
          <div className="flex items-start gap-2.5">
            <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Licence Holder / Proprietor
              </dt>
              <dd className="mt-0.5 font-medium text-slate-900">{licenseHolder.name}</dd>
              <dd className="mt-0.5 text-slate-600">{licenseHolder.address}</dd>
            </div>
          </div>

          <div>
            <dt className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              Drug Licences
            </dt>
            <dd className="space-y-2.5">
              {drugLicenses.map((license) => (
                <div
                  key={`${license.form}-${license.number}`}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">{license.number}</span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                      {license.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{license.form}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {license.issuedOn ? `Issued: ${formatDate(license.issuedOn)} · ` : ''}
                    Valid until: <strong className="text-slate-700">{formatDate(license.validUntil)}</strong>
                  </p>
                </div>
              ))}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
