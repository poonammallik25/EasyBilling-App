export type Dish = {
  id: string;
  name: string;
  price: number;
  image: string;
};

/**
 * Starting menu. The owner can change every price inside the app.
 * Prices are in Indian rupees.
 */
export const DEFAULT_DISHES: readonly Dish[] = [
  { id: 'khichdi', name: 'Khichdi Bowl', price: 80, image: '/dishes/khichdi.jpg' },
  {
    id: 'paneer',
    name: 'Paneer Butter Masala Bowl',
    price: 170,
    image: '/dishes/paneer-butter-masala.jpg',
  },
  { id: 'chole-bhature', name: 'Chole Bhature', price: 100, image: '/dishes/chole-bhature.jpg' },
  { id: 'masala-dosa', name: 'Masala Dosa', price: 90, image: '/dishes/masala-dosa.jpg' },
  { id: 'veg-pulao', name: 'Veg Pulao Bowl', price: 110, image: '/dishes/veg-pulao.jpg' },
  { id: 'dal-rice', name: 'Dal Tadka Rice Bowl', price: 120, image: '/dishes/dal-rice.jpg' },
  { id: 'aloo-paratha', name: 'Aloo Paratha', price: 60, image: '/dishes/aloo-paratha.jpg' },
  { id: 'samosa', name: 'Samosa (2 pcs)', price: 25, image: '/dishes/samosa.jpg' },
  { id: 'masala-chai', name: 'Masala Chai', price: 20, image: '/dishes/masala-chai.jpg' },
  { id: 'sweet-lassi', name: 'Sweet Lassi', price: 50, image: '/dishes/sweet-lassi.jpg' },
];

export const DEFAULT_PRICES: Record<string, number> = Object.fromEntries(
  DEFAULT_DISHES.map((dish) => [dish.id, dish.price]),
);
