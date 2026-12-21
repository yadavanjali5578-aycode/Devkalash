export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin';
  created_at?: string;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image_url: string;
  price_range: string;
  sort_order: number;
  product_count?: number;
}

export interface ProductVariant {
  label: string;
  price: number;
  mrp: number;
  image?: string;
}

export interface Product {
  id: number;
  slug: string;
  sku?: string;
  title: string;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  material: string;
  dimensions: string;
  weight: string;
  origin: string;
  usageTip: string;
  whatsInside: string[];
  mrp: number;
  price: number;
  discountPercent: number;
  stock: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  variants: ProductVariant[];
  images: string[];
  isFeatured: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  createdAt?: string;
}

export interface Review {
  id: number;
  product_id: number;
  user_id?: number;
  author_name: string;
  rating: number;
  title: string;
  comment: string;
  verified_purchase: number;
  created_at: string;
}

export interface CartItem {
  id: number;
  productId: number;
  slug: string;
  title: string;
  categoryName: string;
  variantLabel: string;
  unitPrice: number;
  unitMrp: number;
  quantity: number;
  stock: number;
  image: string;
}

export interface Address {
  id: number;
  user_id: number;
  full_name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  label: string;
  is_default: number;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  product_title: string;
  product_image: string;
  variant_label: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  status: OrderStatus;
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  total_amount: number;
  coupon_code: string;
  payment_method: string;
  payment_status: string;
  delivery_option: string;
  shipping_address: {
    full_name: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  tracking_note: string;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
}

export interface Coupon {
  id: number;
  code: string;
  description: string;
  discount_type: 'percent' | 'flat';
  discount_value: number;
  min_order_amount: number;
  max_discount: number;
  is_active: number;
  expires_at: string;
}
