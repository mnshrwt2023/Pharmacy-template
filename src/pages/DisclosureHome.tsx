import { BadgeCheck, Building2, Camera, Clock3, PackageCheck, Phone, ShieldCheck, Store } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { LoadedPharmacyData } from '../types';
import { AuditLog } from '../components/AuditLog';
import { MagneticLink } from '../components/MagneticLink';
import { PharmacistCard } from '../components/PharmacistCard';
import { StockSection } from '../components/StockSection';
import { StoreCard } from '../components/StoreCard';

interface DisclosureHomeProps {
  data: LoadedPharmacyData;
}

export function DisclosureHome({ data }: DisclosureHomeProps) {
  const { config, stock, updates } = data;
  const mainRef = useRef<HTMLElement>(null);
  const [showStorePhoto, setShowStorePhoto] = useState(false);
  const [isHoveringStoreCard, setIsHoveringStoreCard] = useState(false);
  const inStock = stock.filter((item) => item.availability.toLowerCase().includes('in stock')).length;
  const storePhotoVisible = showStorePhoto || isHoveringStoreCard;

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>('.motion-reveal'));
    if (targets.length === 0) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach((target) => target.classList.add('is-visible'));
      return;
    }

    if (!('IntersectionObserver' in window)) {
      targets.forEach((target) => target.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          entry.target.classList.remove('is-pending');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' },
    );

    targets.forEach((target) => {
      target.classList.add('is-pending');
      observer.observe(target);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <main ref={mainRef}>
      <section className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-8">
        <div className="hero-panel rounded-[1.75rem] px-5 py-7 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <div className="grid items-center gap-9 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="motion-enter max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d6e2da] bg-white/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#1E463A]">
                <span className="h-2 w-2 rounded-full bg-[#D96B43]" />
                Your trusted neighborhood pharmacy
              </div>
              <h1 className="text-[2.65rem] leading-[0.98] text-[#1E463A] sm:text-[4rem] lg:text-[4.25rem]">
                {config.store.firmName}
              </h1>
              {config.store.tagline && (
                <p className="mt-5 max-w-xl text-base leading-7 text-[#52665f] sm:text-lg">
                  {config.store.tagline}
                </p>
              )}

              <div className="mt-7 flex flex-wrap gap-3">
                <MagneticLink
                  href="#stock"
                  cursorLabel="STOCK"
                  className="inline-flex items-center justify-center rounded-full bg-[#D96B43] px-5 py-3 text-sm font-bold text-white shadow-[0_12px_28px_rgba(217,107,67,0.22)] transition hover:-translate-y-0.5 hover:bg-[#c85e38]"
                >
                  Check medicine stock
                </MagneticLink>
                {config.store.phone && (
                  <MagneticLink
                    href={`tel:${config.store.phone.replace(/\s+/g, '')}`}
                    cursorLabel="CALL"
                    className="inline-flex items-center gap-2 rounded-full border border-[#cad8d0] bg-white/80 px-5 py-3 text-sm font-bold text-[#1E463A] transition hover:bg-white"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Call the pharmacy
                  </MagneticLink>
                )}
              </div>
            </div>

            <div className="motion-enter motion-delay-1 relative mx-auto w-full max-w-[390px]">
              <button
                type="button"
                aria-label="Preview a photo of a pharmacy medicine aisle. Hover or activate to show it."
                aria-controls="storefront-preview"
                aria-expanded={storePhotoVisible}
                data-preview-visible={storePhotoVisible}
                data-cursor-morph="VIEW"
                onMouseEnter={() => setIsHoveringStoreCard(true)}
                onMouseLeave={() => setIsHoveringStoreCard(false)}
                onClick={() => setShowStorePhoto((visible) => !visible)}
                className="hero-photo-stage block w-full rounded-[1.5rem] border border-white/70 bg-[#1E463A] p-3 text-left shadow-[0_24px_60px_rgba(30,70,58,0.18)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D96B43]"
              >
                <span className="hero-photo-details relative z-10 block rounded-[1.1rem] bg-[#FAF9F6] px-5 py-6 sm:px-7">
                  <span className="flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E3EFEA] text-[#1E463A]">
                      <Store className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf5f0] px-2.5 py-1 text-[11px] font-bold text-[#1E463A]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#5D9875]" />
                      STORE DETAILS
                    </span>
                  </span>
                  <span className="mt-6 block text-xs font-bold uppercase tracking-[0.15em] text-[#87958f]">Visit us</span>
                  <span className="mt-2 block text-lg font-bold leading-6 text-[#21352f]">{config.store.premisesAddress}</span>
                  {config.store.timings && (
                    <span className="mt-5 flex items-center gap-2 border-t border-[#e7e3da] pt-4 text-sm text-[#52665f]">
                      <Clock3 className="h-4 w-4 shrink-0 text-[#D96B43]" aria-hidden="true" />
                      {config.store.timings}
                    </span>
                  )}
                  <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#1E463A]">
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    Hover or tap to preview the pharmacy
                  </span>
                </span>
                <span
                  id="storefront-preview"
                  className="hero-photo-preview absolute inset-3 flex flex-col justify-between overflow-hidden rounded-[1.1rem] p-5 text-left text-white sm:p-7"
                  aria-hidden={!storePhotoVisible}
                >
                  <img
                    src="./storefront.jpg"
                    alt="Shelves of assorted medicine bottles in a pharmacy aisle"
                    width="525"
                    height="350"
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <span className="absolute inset-0 bg-gradient-to-b from-[#173b32]/35 via-transparent to-[#173b32]/85" />
                  <span className="relative z-10 flex w-fit items-center gap-2 rounded-full border border-white/25 bg-[#173b32]/45 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.15em] text-white backdrop-blur-sm">
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    Pharmacy aisle
                  </span>
                  <span className="relative z-10 mt-8 block text-lg font-semibold leading-6 text-white drop-shadow-sm">
                    Everyday care, close to home
                    <span className="mt-1 block text-xs font-medium text-white/80">
                      Photo preview
                    </span>
                  </span>
                </span>
              </button>
              <div className="absolute -right-3 -bottom-4 hidden h-20 w-20 items-center justify-center rounded-full border-[8px] border-[#EEF3ED] bg-[#D96B43] text-center text-[10px] font-bold leading-3 text-white sm:flex">
                CARE<br />CLOSE<br />BY
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
        <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(250px,0.8fr)]">
          <StoreCard config={config} />
          <aside
            className="trust-strip motion-reveal rounded-2xl p-5 sm:p-6"
            aria-labelledby="trust-strip-heading"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#c1ddcb]">
              Pharmacy overview
            </p>
            <h2 id="trust-strip-heading" className="mt-1 text-2xl text-white">
              At a glance
            </h2>
            <p className="mt-1 text-xs leading-5 text-white/65">
              Key store and availability information.
            </p>

            <dl className="mt-4">
              <div className="trust-stat-row">
                <Building2 className="h-5 w-5 shrink-0 text-[#c1ddcb]" aria-hidden="true" />
                <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                  <dt>Active licences</dt>
                  <dd>{config.drugLicenses.length}</dd>
                </div>
              </div>
              <div className="trust-stat-row">
                <BadgeCheck className="h-5 w-5 shrink-0 text-[#c1ddcb]" aria-hidden="true" />
                <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                  <dt>Registered pharmacist</dt>
                  <dd>{config.pharmacists.length}</dd>
                </div>
              </div>
              <div className="trust-stat-row">
                <PackageCheck className="h-5 w-5 shrink-0 text-[#c1ddcb]" aria-hidden="true" />
                <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                  <dt>Medicines in stock</dt>
                  <dd>{inStock}</dd>
                </div>
              </div>
              <div className="trust-stat-row">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#c1ddcb]" aria-hidden="true" />
                <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                  <dt>Disclosure status</dt>
                  <dd className="trust-status">Public</dd>
                </div>
              </div>
            </dl>
          </aside>
        </div>

        <div className="mt-5 space-y-5">
        <PharmacistCard pharmacists={config.pharmacists} />
        <StockSection config={config} items={stock} />
        <AuditLog entries={updates} />
        </div>
      </div>
    </main>
  );
}
