import { AlertCircle } from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import { CursorMorph } from './components/CursorMorph';
import { Header } from './components/Header';
import { loadPharmacyData } from './lib/data';
import { DisclosureHome } from './pages/DisclosureHome';
import type { LoadedPharmacyData } from './types';

const QrStandee = lazy(() =>
  import('./pages/QrStandee').then(({ QrStandee: page }) => ({ default: page })),
);

function readRoute(): 'home' | 'qr' {
  if (typeof window === 'undefined') return 'home';
  return window.location.hash === '#/qr' ? 'qr' : 'home';
}

export function App() {
  const [route, setRoute] = useState<'home' | 'qr'>(readRoute);
  const [data, setData] = useState<LoadedPharmacyData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadPharmacyData()
      .then((loaded) => {
        if (cancelled) return;
        setData(loaded);
        document.title = `${loaded.config.store.firmName} — Pharmacy & Wellness`;
        if (loaded.config.theme?.accentHex) {
          document.documentElement.style.setProperty('--accent', loaded.config.theme.accentHex);
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load pharmacy data.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const navigate = (next: 'home' | 'qr') => {
    window.location.hash = next === 'qr' ? '#/qr' : '#/';
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (error) {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl items-center px-4 py-12">
        <div className="w-full rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-900">
          <div className="flex items-center gap-2 font-semibold">
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Unable to load disclosure data</span>
          </div>
          <p className="mt-2 text-sm text-rose-800">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <p className="text-sm font-medium text-slate-600">Loading compliance disclosure...</p>
      </div>
    );
  }

  return (
    <div className="pharmacy-shell flex min-h-screen flex-col text-slate-900">
      <CursorMorph />
      <Header config={data.config} route={route} onNavigate={navigate} />

      <div className="flex-1">
        {route === 'qr' ? (
          <Suspense
            fallback={
              <div className="flex min-h-64 items-center justify-center px-4 text-sm text-slate-600">
                Preparing your QR standee...
              </div>
            }
          >
            <QrStandee config={data.config} />
          </Suspense>
        ) : (
          <DisclosureHome data={data} />
        )}
      </div>

      <footer className="no-print mt-10 border-t border-[#e7e3da] bg-[#f4f1e9]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {data.config.store.firmName}. Public access without login.
          </p>
          {data.config.compliance.disclaimer && (
            <p className="sm:max-w-md sm:text-right">{data.config.compliance.disclaimer}</p>
          )}
        </div>
      </footer>
    </div>
  );
}

export default App;
