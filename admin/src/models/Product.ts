export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  discount?: number;
  stock: number;
  brand: string;
  model: string;
  color?: string;
  storage?: string;
  ram?: string;
  screenSize?: string;
  camera?: string;
  battery?: string;
  os?: string;
  images: string[];
  categoryId: number;
  status: 'active' | 'inactive';
  Category?: {
    id: number;
    name: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export default Product;

