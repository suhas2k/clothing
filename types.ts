export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: 'outerwear' | 'tailoring' | 'knits' | 'denim' | 'shirts' | 'accessories';
  gender: 'men' | 'women' | 'unisex';
  price: number;
  originalPrice?: number;
  discountBadge?: string;
  rating: number;
  reviewCount: number;
  isNew?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  inStock: boolean;
  stockCount: number;
  images: string[];
  colors: { name: string; hex: string; inStock?: boolean }[];
  sizes: ('XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL')[];
  description: string;
  silhouette: string;
  materials: string[];
  care: string[];
  origin: string;
  sustainability: string;
  reviews: {
    id: string;
    author: string;
    rating: number;
    date: string;
    title: string;
    comment: string;
    verified: boolean;
  }[];
}

export interface CartItem {
  product: Product;
  selectedColor: string;
  selectedSize: string;
  quantity: number;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  status: 'Processing' | 'Tailored in Atelier' | 'Dispatched' | 'In Transit' | 'Delivered';
  trackingNumber: string;
  carrier: string;
  estimatedDelivery: string;
  shippingAddress: {
    name: string;
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
}

export type ActiveScreen = 
  | 'home'
  | 'shop'
  | 'product-detail'
  | 'cart'
  | 'checkout'
  | 'auth'
  | 'account'
  | 'wishlist'
  | 'order-success'
  | '404';
