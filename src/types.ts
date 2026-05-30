export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  description: string;
  category: string;
  image: string; // Unsplash URL or base64
  images: string[]; // for the luxury gallery
  colors: string[]; // Gold, Silver, Dark Rose, etc.
  specifications: string[]; // high-end watch specs
  stock: number;
  rating?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  selectedColor: string;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  governorate: string;
  notes?: string;
  items: OrderItem[];
  shippingFee: number; // 80 EGP
  totalAmount: number; // sum(item * qty) + shippingFee
  paymentScreenshot: string; // Base64 data URL
  status: 'pending' | 'processing' | 'shipped' | 'cancelled';
  createdAt: string;
}

export interface AuthState {
  token: string | null;
  username: string | null;
  isAuthenticated: boolean;
}
