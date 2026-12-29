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