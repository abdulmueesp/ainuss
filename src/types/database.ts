export interface Category {
  id: string;
  name: string;
  image?: string | null;
  created_at?: string;
}

export interface HighlightBadge {
  id: string;
  name: string;
  image_url: string;
  created_at?: string;
}

export interface Announcement {
  id: string;
  text: string;
  is_active?: boolean;
  created_at?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
}
export interface Item {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  offer_price?: number | null;
  category_id?: string | null;
  highlight_badge_ids?: string[];
  images?: string[];
  in_stock?: boolean;
  created_at?: string;
}

export interface Hamper {
  id: string;
  name: string;
  category_id?: string | null;
  highlight_badge_ids?: string[];
  in_stock: boolean;
  service_charge: number;
  items_total: number;
  total_price: number;
  short_description?: string | null;
  item_ids: string[];
  images: string[];
  created_at?: string;
}

export interface Profile {
  id: string;
  email: string;
  is_blocked: boolean;
}

export interface OrderCustomItem {
  id?: string;
  image?: string | null;
  name?: string;
  title?: string;
  quantity?: number;
  price?: number;
}

export interface OrderItem {
  id?: string;
  image?: string | null;
  name?: string;
  title?: string;
  quantity?: number;
  price?: number;
  type?: string;
  customItems?: OrderCustomItem[];
  [key: string]: unknown;
}

export interface Order {
  id: string;
  created_at?: string;
  order_ref?: string | null;
  customer_email?: string | null;
  sender_name?: string | null;
  relationship?: string | null;
  receiver_name?: string | null;
  receiver_phone?: string | null;
  expected_delivery?: string | null;
  formatted_address?: string | null;
  house_no?: string | null;
  landmark?: string | null;
  town_city?: string | null;
  postal_name?: string | null;
  district?: string | null;
  pincode?: string | null;
  phone1?: string | null;
  phone2?: string | null;
  location_link?: string | null;
  gift_note?: string | null;
  items?: OrderItem[] | string | null;
  subtotal?: number | null;
  service_charge?: number | null;
  total_amount?: number | null;
  payment_method?: string | null;
  payment_status?: string | null;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  order_status?: string | null;
}