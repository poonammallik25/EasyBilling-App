import type { Dish } from '../data/dishes';
import { formatRupees } from '../lib/pricing';
import { PlusIcon } from './Icons';

type DishCardProps = {
  dish: Dish;
  price: number;
  count: number;
  onAdd: (dish: Dish) => void;
};

export function DishCard({ dish, price, count, onAdd }: DishCardProps) {
  const isSelected = count > 0;

  return (
    <button
      type="button"
      className={`dish-card${isSelected ? ' selected' : ''}`}
      onClick={() => onAdd(dish)}
      aria-label={`Add ${dish.name}, ${formatRupees(price)}. Tap again for one more.`}
    >
      <span className="dish-photo-wrap">
        <img
          className="dish-photo"
          src={dish.image}
          alt=""
          width={1024}
          height={1024}
          draggable={false}
        />
        <span className="dish-price">{formatRupees(price)}</span>
        {isSelected ? (
          <span key={count} className="dish-count" aria-hidden="true">
            ×{count}
          </span>
        ) : (
          <span className="dish-add" aria-hidden="true">
            <PlusIcon size={22} />
          </span>
        )}
      </span>
      <span className="dish-name">{dish.name}</span>
    </button>
  );
}
