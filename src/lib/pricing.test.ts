import { describe, expect, it } from 'vitest';
import {
  calculateTotal,
  countByDish,
  formatRupees,
  parsePrice,
  sanitisePrices,
  type BillLine,
} from './pricing';

describe('pricing helpers', () => {
  it('adds the price of every separate bowl to the total', () => {
    const lines: BillLine[] = [
      { id: '1', dishId: 'khichdi', name: 'Khichdi Bowl', price: 80 },
      { id: '2', dishId: 'khichdi', name: 'Khichdi Bowl', price: 80 },
      { id: '3', dishId: 'samosa', name: 'Samosa (2 pcs)', price: 25 },
    ];

    expect(calculateTotal(lines)).toBe(185);
    expect(countByDish(lines)).toEqual({ khichdi: 2, samosa: 1 });
  });

  it('formats rupees in the Indian number style', () => {
    expect(formatRupees(80)).toBe('₹80');
    expect(formatRupees(125000)).toBe('₹1,25,000');
    expect(formatRupees(Number.NaN)).toBe('₹0');
  });

  it.each([
    ['80', 80],
    [' 125 ', 125],
    ['1', 1],
    ['99999', 99999],
  ])('accepts a valid owner price: %s', (raw, expected) => {
    expect(parsePrice(raw)).toBe(expected);
  });

  it.each(['', '0', '-5', '12.5', 'abc', '100000', '1e3'])(
    'rejects an invalid owner price: %s',
    (raw) => {
      expect(parsePrice(raw)).toBeNull();
    },
  );

  it('keeps saved prices and fills missing dishes with defaults', () => {
    const dishes = [
      { id: 'a', price: 10 },
      { id: 'b', price: 20 },
    ];

    expect(sanitisePrices({ a: 45, b: 'bad', unknown: 99 }, dishes)).toEqual({
      a: 45,
      b: 20,
    });
    expect(sanitisePrices(null, dishes)).toEqual({ a: 10, b: 20 });
  });
});
