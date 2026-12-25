import { Info, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { getQrTargetUrl, isPlaceholderUrl } from '../lib/format';
import type { StoreConfig } from '../types';

interface QrStandeeProps {
  config: StoreConfig;
}

export function QrStandee({ config }: QrStandeeProps) {
  const qrUrl = getQrTargetUrl(config.publicUrl);
  const usingFallback = isPlaceholderUrl(config.publicUrl);

  return (
    <main className="mx-auto max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <div className="no-print mb-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Counter QR Standee</h1>
            <p className="text-sm text-slate-600">
              Print this page (A4 or A5) and place it prominently at the billing counter.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="accent-bg inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Print Standee</span>
          </button>
        </div>

        {usingFallback && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            <span>
              <strong>Preview URL active:</strong> Update <code>publicUrl</code> inside{' '}
              <code>public/data/store.config.json</code> with your live HTTPS domain before
              printing the final counter standee.
            </span>
          </div>
        )}
      </div>

      <article className="print-sheet mx-auto rounded-2xl border-2 border-slate-900 bg-white p-8 text-center shadow-sm sm:p-10">
        <p className="accent-text text-xs font-bold uppercase tracking-widest">
          Public Pharmacy Disclosure
        </p>

        <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          {config.store.firmName}
        </h2>

        <p className="mt-1 text-sm text-slate-600">{config.store.premisesAddress}</p>

        <div className="mx-auto my-7 inline-flex rounded-2xl border border-slate-200 bg-white p-5">
          <QRCodeSVG
            value={qrUrl}
            size={220}
            level="M"
            includeMargin={false}
            bgColor="#ffffff"
            fgColor="#0f172a"
          />
        </div>

        <p className="text-base font-semibold text-slate-900">
          Scan to Verify Drug Licence, Pharmacist &amp; Weekly Medicine Stock
        </p>

        <p className="mt-2 break-all rounded-md bg-slate-100 px-3 py-1.5 font-mono text-xs text-slate-800">
          {qrUrl}
        </p>

        <div className="mt-6 grid gap-2 border-t border-slate-200 pt-5 text-xs text-slate-700 sm:grid-cols-2">
          {config.drugLicenses.map((license) => (
            <div key={`${license.form}-${license.number}`} className="rounded-md bg-slate-50 p-2.5">
              <p className="font-semibold text-slate-900">{license.number}</p>
              <p className="text-slate-500">{license.form}</p>
            </div>
          ))}
        </div>

        <p className="mt-5 text-[11px] text-slate-500">
          Reference: {config.compliance.circularRef} · No login or app required to view.
        </p>
      </article>
    </main>
  );
}
