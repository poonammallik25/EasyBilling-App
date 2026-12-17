import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Dish } from '../data/dishes';
import { formatRupees, parsePrice, type PriceMap } from '../lib/pricing';
import { CheckIcon, CloseIcon, RotateCcwIcon } from './Icons';

type PriceManagerProps = {
  dishes: readonly Dish[];
  prices: PriceMap;
  defaultPrices: PriceMap;
  onSave: (prices: PriceMap) => void;
  onClose: () => void;
};

type Draft = Record<string, string>;
type Errors = Record<string, string>;

function makeDraft(dishes: readonly Dish[], prices: PriceMap): Draft {
  return Object.fromEntries(dishes.map((dish) => [dish.id, String(prices[dish.id] ?? dish.price)]));
}

export function PriceManager({
  dishes,
  prices,
  defaultPrices,
  onSave,
  onClose,
}: PriceManagerProps) {
  const [draft, setDraft] = useState<Draft>(() => makeDraft(dishes, prices));
  const [errors, setErrors] = useState<Errors>({});
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstInputRef.current?.focus();
    firstInputRef.current?.select();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const handlePriceChange = (dishId: string, value: string) => {
    setDraft((current) => ({ ...current, [dishId]: value }));
    setErrors((current) => {
      if (!current[dishId]) return current;
      const next = { ...current };
      delete next[dishId];
      return next;
    });
  };

  const handleReset = () => {
    setDraft(makeDraft(dishes, defaultPrices));
    setErrors({});
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Errors = {};
    const nextPrices: PriceMap = {};

    for (const dish of dishes) {
      const value = parsePrice(draft[dish.id] ?? '');
      if (value === null) {
        nextErrors[dish.id] = 'Enter a whole number from 1 to 99999.';
      } else {
        nextPrices[dish.id] = value;
      }
    }

    setErrors(nextErrors);

    const firstInvalidDish = dishes.find((dish) => nextErrors[dish.id]);
    if (firstInvalidDish) {
      document.getElementById(`price-${firstInvalidDish.id}`)?.focus();
      return;
    }

    onSave(nextPrices);
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="price-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="price-dialog-title"
      >
        <header className="price-dialog-head">
          <div>
            <p className="eyebrow">Owner only</p>
            <h2 id="price-dialog-title">Set dish prices</h2>
            <p className="price-dialog-sub">
              Type the price for one bowl or one plate. Then press Save prices.
            </p>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close price settings"
          >
            <CloseIcon size={22} />
          </button>
        </header>

        <form onSubmit={handleSubmit} noValidate>
          <div className="price-list">
            {dishes.map((dish, index) => {
              const error = errors[dish.id];
              const inputId = `price-${dish.id}`;
              const errorId = `price-error-${dish.id}`;

              return (
                <div className={`price-row${error ? ' has-error' : ''}`} key={dish.id}>
                  <img
                    className="price-thumb"
                    src={dish.image}
                    alt=""
                    width={52}
                    height={52}
                  />
                  <div className="price-dish">
                    <label htmlFor={inputId} className="price-dish-name">
                      {dish.name}
                    </label>
                    <span className="price-default">Default {formatRupees(dish.price)}</span>
                  </div>
                  <div className="price-field">
                    <span className="rupee" aria-hidden="true">
                      ₹
                    </span>
                    <input
                      ref={index === 0 ? firstInputRef : undefined}
                      id={inputId}
                      className="price-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={draft[dish.id] ?? ''}
                      onChange={(event) => handlePriceChange(dish.id, event.target.value)}
                      onFocus={(event) => event.currentTarget.select()}
                      aria-label={`Price for ${dish.name} in rupees`}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? errorId : undefined}
                    />
                  </div>
                  {error && (
                    <p className="price-error" id={errorId} role="alert">
                      {error}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <footer className="price-dialog-foot">
            <button type="button" className="ghost-button" onClick={handleReset}>
              <RotateCcwIcon size={17} />
              Reset to defaults
            </button>
            <div className="price-dialog-actions">
              <button type="button" className="secondary-button" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="primary-button">
                <CheckIcon size={20} />
                Save prices
              </button>
            </div>
          </footer>
        </form>
      </section>
    </div>
  );
}
