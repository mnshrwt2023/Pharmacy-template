export interface DrugLicense {
  form: string;
  number: string;
  issuedOn?: string;
  validUntil: string;
  status: string;
}

export interface Pharmacist {
  name: string;
  registrationNumber: string;
  council: string;
  validUntil?: string;
  status: string;
  dutyHours?: string;
  photoUrl: string;
}

export interface StoreConfig {
  isSampleData?: boolean;
  theme?: {
    accentHex?: string;
  };
  publicUrl: string;
  store: {
    firmName: string;
    tagline?: string;
    storeType: string;
    premisesAddress: string;
    phone?: string;
    email?: string;
    timings?: string;
  };
  licenseHolder: {
    name: string;
    address: string;
  };
  drugLicenses: DrugLicense[];
  pharmacists: Pharmacist[];
  stock: {
    lastUpdated: string;
    maxAgeDays: number;
    showHospitalPricing?: boolean;
    csvUrl: string;
    pageSize?: number;
  };
  compliance: {
    circularRef: string;
    effectiveDate?: string;
    disclaimer?: string;
  };
}

export type AvailabilityStatus = 'In Stock' | 'Low Stock' | 'Out of Stock' | string;

export interface StockItem {
  medicineName: string;
  genericSalt: string;
  category: string;
  availability: AvailabilityStatus;
  updatedDate: string;
  manufacturer?: string;
  ptr?: string;
  ptc?: string;
  mrp?: string;
}

export interface UpdateLogEntry {
  date: string;
  itemCount: number;
  updatedBy?: string;
  summary: string;
  sourceHash?: string;
}

export interface LoadedPharmacyData {
  config: StoreConfig;
  stock: StockItem[];
  updates: UpdateLogEntry[];
}
