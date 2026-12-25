import Papa from 'papaparse';
import type { LoadedPharmacyData, StockItem, StoreConfig, UpdateLogEntry } from '../types';

interface RawStockRow {
  medicine_name?: string;
  generic_salt?: string;
  category?: string;
  availability?: string;
  updated_date?: string;
  manufacturer?: string;
  ptr?: string;
  ptc?: string;
  mrp?: string;
}

function getAppBaseUrl(): URL {
  let pathname = window.location.pathname;
  if (pathname.endsWith('.html')) {
    pathname = pathname.slice(0, pathname.lastIndexOf('/') + 1);
  } else if (!pathname.endsWith('/')) {
    pathname += '/';
  }
  return new URL(pathname, window.location.origin);
}

async function fetchJson<T>(path: string, label: string): Promise<T> {
  const url = new URL(path, getAppBaseUrl());
  const response = await fetch(url, { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`Could not load ${label} at ${url} (HTTP ${response.status}).`);
  }

  const text = (await response.text()).replace(/^\uFEFF/, '');
  try {
    return JSON.parse(text) as T;
  } catch {
    const looksLikeHtml = /^\s*</.test(text);
    const detail = looksLikeHtml
      ? 'the server returned HTML instead of JSON'
      : 'the response is not valid JSON';
    throw new Error(
      `Could not parse ${label} at ${url}: ${detail}. Check that the data file exists in the deployed data folder.`,
    );
  }
}

function normalizeAvailability(value?: string): string {
  const clean = (value ?? '').trim();
  if (!clean) return 'In Stock';
  const lower = clean.toLowerCase();
  if (lower.includes('out')) return 'Out of Stock';
  if (lower.includes('low') || lower.includes('limited')) return 'Low Stock';
  if (lower.includes('in')) return 'In Stock';
  return clean;
}

export async function loadPharmacyData(): Promise<LoadedPharmacyData> {
  const config = await fetchJson<StoreConfig>('data/store.config.json', 'store configuration');

  const [csvText, updates] = await Promise.all([
    fetch(new URL(config.stock.csvUrl || 'data/stock.csv', getAppBaseUrl()), {
      cache: 'no-cache',
    }).then((res) => {
      if (!res.ok) {
        throw new Error(`Could not load stock CSV at ${res.url} (HTTP ${res.status}).`);
      }
      return res.text();
    }),
    fetchJson<UpdateLogEntry[]>('data/updates.json', 'stock update history'),
  ]);

  const parsedCsv = Papa.parse<RawStockRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim().toLowerCase().replace(/\s+/g, '_'),
  });

  const stock: StockItem[] = parsedCsv.data
    .filter((row) => (row.medicine_name ?? '').trim().length > 0)
    .map((row) => ({
      medicineName: (row.medicine_name ?? '').trim(),
      genericSalt: (row.generic_salt ?? '').trim() || '—',
      category: (row.category ?? '').trim() || 'General',
      availability: normalizeAvailability(row.availability),
      updatedDate: (row.updated_date ?? '').trim(),
      manufacturer: (row.manufacturer ?? '').trim(),
      ptr: (row.ptr ?? '').trim(),
      ptc: (row.ptc ?? '').trim(),
      mrp: (row.mrp ?? '').trim(),
    }));

  return { config, stock, updates };
}
