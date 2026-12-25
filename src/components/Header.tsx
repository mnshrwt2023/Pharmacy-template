import { Cross, QrCode } from 'lucide-react';
import type { StoreConfig } from '../types';
import { MagneticLink } from './MagneticLink';

interface HeaderProps {
  config: StoreConfig;
  route: 'home' | 'qr';
  onNavigate: (route: 'home' | 'qr') => void;
}

export function Header({ config, route, onNavigate }: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#e7e3da] bg-[#faf9f6]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="flex min-w-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E463A]"
        >
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1E463A] text-white shadow-[0_8px_22px_rgba(30,70,58,0.16)]"
            aria-hidden="true"
          >
            <Cross className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-900 sm:text-base">
              {config.store.firmName}
            </p>
            <p className="truncate text-xs text-slate-500">
              {config.store.storeType}
            </p>
          </div>
        </a>

        <nav className="flex shrink-0 items-center gap-1 sm:gap-2" aria-label="Primary">
          {route === 'home' ? (
            <>
              <a
                href="#licences"
                className="hidden rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 md:inline-flex"
              >
                Licences
              </a>
              <a
                href="#pharmacist"
                className="hidden rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 md:inline-flex"
              >
                Pharmacist
              </a>
              <a
                href="#stock"
                className="hidden rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 md:inline-flex"
              >
                Stock
              </a>
              <a
                href="#updates"
                className="hidden rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 md:inline-flex"
              >
                Updates
              </a>
              <MagneticLink
                href="#/qr"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('qr');
                }}
                cursorLabel="QR"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D96B43] px-4 py-2 text-sm font-bold text-white shadow-[0_8px_18px_rgba(217,107,67,0.18)] transition hover:-translate-y-0.5"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                <span>QR Standee</span>
              </MagneticLink>
            </>
          ) : (
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Back to Disclosure
            </a>
          )}
        </nav>
      </div>
    </header>
  );
}
