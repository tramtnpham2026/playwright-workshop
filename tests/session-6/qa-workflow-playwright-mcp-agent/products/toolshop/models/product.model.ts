/** A product of the catalogue, as the tests use it. */
export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  inStock: boolean;
  ecoFriendly: boolean;
}
