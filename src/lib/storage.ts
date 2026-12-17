import { DEFAULT_DISHES } from '../data/dishes';
import { sanitisePrices, type PriceMap } from './pricing';

export const PRICES_KEY = 'easybilling.prices.v1';
export const BILL_NUMBER_KEY = 'easybilling.billNumber.v1';
export const STARTING_BILL_NUMBER = 1001;

function readValue(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeValue(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Private browsing or full storage: the app still works for this session.
  }
}

export function loadPrices(): PriceMap {
  const raw = readValue(PRICES_KEY);
  if (!raw) return sanitisePrices(null, DEFAULT_DISHES);

  try {
    return sanitisePrices(JSON.parse(raw), DEFAULT_DISHES);
  } catch {
    return sanitisePrices(null, DEFAULT_DISHES);
  }
}

export function savePrices(prices: PriceMap): void {
  writeValue(PRICES_KEY, JSON.stringify(prices));
}

export function loadBillNumber(): number {
  const raw = readValue(BILL_NUMBER_KEY);
  const parsed = raw === null ? Number.NaN : Number(raw);

  if (Number.isSafeInteger(parsed) && parsed >= STARTING_BILL_NUMBER) {
    return parsed;
  }

  return STARTING_BILL_NUMBER;
}

export function saveBillNumber(billNumber: number): void {
  writeValue(BILL_NUMBER_KEY, String(billNumber));
}
