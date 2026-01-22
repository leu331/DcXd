export interface Product {
  id: string;
  image_url: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  isAvailable: boolean;
  createdAt: Date;
}
