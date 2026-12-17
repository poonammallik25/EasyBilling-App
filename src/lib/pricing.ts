export type PriceMap = Record<string, number>;

/** One bowl, plate or glass on the bill. Each tap adds one line. */
export type BillLine = {
  id: string;
  dishId: string;
  name: string;
  price: number;
};

export const MIN_PRICE = 1;
export const MAX_PRICE = 99_999;

/** Format a whole rupee amount in the Indian style, for example ₹1,25,000. */
export function formatRupees(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safeAmount.toLocaleString('en-IN')}`;
}

/**
 * Read a price typed by the owner.
 * Only whole rupees from 1 to 99,999 are accepted.
 */
export function parsePrice(raw: string): number | null {
  const text = raw.trim();
  if (!/^\d{1,5}$/.test(text)) return null;

  const value = Number(text);
  if (!Number.isSafeInteger(value) || value < MIN_PRICE || value > MAX_PRICE) return null;

  return value;
}

/** Every line is one dish, so the total is the sum of all line prices. */
export function calculateTotal(lines: readonly BillLine[]): number {
  return lines.reduce((sum, line) => sum + line.price, 0);
}

/** How many times each dish was tapped. */
export function countByDish(lines: readonly BillLine[]): Record<string, number> {
  return lines.reduce<Record<string, number>>((counts, line) => {
    counts[line.dishId] = (counts[line.dishId] ?? 0) + 1;
    return counts;
  }, {});
}

type PriceableDish = {
  id: string;
  price: number;
};

/**
 * Build a complete price list from saved data.
 * Missing or bad values fall back to the dish's starting price.
 */
export function sanitisePrices(
  stored: unknown,
  dishes: readonly PriceableDish[],
): PriceMap {
  const prices: PriceMap = Object.fromEntries(dishes.map((dish) => [dish.id, dish.price]));

  if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
    const saved = stored as Record<string, unknown>;
    for (const dish of dishes) {
      const value = saved[dish.id];
      if (
        typeof value === 'number' &&
        Number.isSafeInteger(value) &&
        value >= MIN_PRICE &&
        value <= MAX_PRICE
      ) {
        prices[dish.id] = value;
      }
    }
  }

  return prices;
}
