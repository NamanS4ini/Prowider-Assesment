export const SERVICES = [
  { serviceType: 1, name: "Service 1" },
  { serviceType: 2, name: "Service 2" },
  { serviceType: 3, name: "Service 3" },
] as const;

export const PROVIDERS = [
  { providerNumber: 1, name: "Provider 1", serviceTypes: [1, 3] },
  { providerNumber: 2, name: "Provider 2", serviceTypes: [1, 3] },
  { providerNumber: 3, name: "Provider 3", serviceTypes: [1, 3] },
  { providerNumber: 4, name: "Provider 4", serviceTypes: [1, 3] },
  { providerNumber: 5, name: "Provider 5", serviceTypes: [2, 3] },
  { providerNumber: 6, name: "Provider 6", serviceTypes: [2, 3] },
  { providerNumber: 7, name: "Provider 7", serviceTypes: [2, 3] },
  { providerNumber: 8, name: "Provider 8", serviceTypes: [2, 3] },
] as const;

export const MANDATORY_PROVIDER_MAP: Record<number, number[]> = {
  1: [1],
  2: [5],
  3: [1, 4],
};

export const FAIR_POOL_MAP: Record<number, number[]> = {
  1: [2, 3, 4],
  2: [6, 7, 8],
  3: [2, 3, 5, 6, 7, 8],
};

export const MONTHLY_QUOTA = 10;

export function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "").trim();
}

export function leadDuplicateKey(phone: string, serviceType: number) {
  return `${normalizePhone(phone)}:${serviceType}`;
}
