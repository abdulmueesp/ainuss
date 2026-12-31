import { supabase } from "../supabaseClient";
import { getAllowedAdminEmails } from "./isAllowedAdmin";
import type { Announcement, Category, Hamper, HighlightBadge, Item, Order, PaginatedResponse, Profile } from "../types/database";

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    throw new Error(error.message);
  }

  return (data as Category[]) || [];
}

export async function createCategory(payload: {
  name: string;
  image?: string | null;
}): Promise<Category> {
  const { data, error } = await supabase
    .from("categories")
    .insert({
      name: payload.name.trim(),
      image: payload.image ?? null,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Category;
}

export async function updateCategory(
  id: string,
  payload: { name?: string; image?: string | null }
): Promise<Category> {
  const updates: { name?: string; image?: string | null } = {};
  if (payload.name !== undefined) {
    updates.name = payload.name.trim();
  }
  if (payload.image !== undefined) {
    updates.image = payload.image ?? null;
  }

  const { data, error } = await supabase
    .from("categories")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Category;
}

async function countCategoryUsage(categoryId: string): Promise<number> {
  const [itemsRes, hampersRes] = await Promise.all([
    supabase
      .from("items")
      .select("id", { count: "exact", head: true })
      .eq("category_id", categoryId),
    supabase
      .from("hampers")
      .select("id", { count: "exact", head: true })
      .eq("category_id", categoryId),
  ]);

  if (itemsRes.error) {
    throw new Error(itemsRes.error.message);
  }
  if (hampersRes.error) {
    throw new Error(hampersRes.error.message);
  }

  return (itemsRes.count || 0) + (hampersRes.count || 0);
}

export async function getCategoryUsageCounts(): Promise<Record<string, number>> {
  const [itemsRes, hampersRes] = await Promise.all([
    supabase.from("items").select("category_id").not("category_id", "is", null),
    supabase.from("hampers").select("category_id").not("category_id", "is", null),
  ]);

  if (itemsRes.error) {
    throw new Error(itemsRes.error.message);
  }
  if (hampersRes.error) {
    throw new Error(hampersRes.error.message);
  }

  const counts: Record<string, number> = {};
  const rows = [
    ...((itemsRes.data as Array<{ category_id: string | null }>) || []),
    ...((hampersRes.data as Array<{ category_id: string | null }>) || []),
  ];

  rows.forEach((row) => {
    if (row.category_id) {
      counts[row.category_id] = (counts[row.category_id] || 0) + 1;
    }
  });

  return counts;
}

export async function deleteCategory(id: string): Promise<void> {
  const count = await countCategoryUsage(id);
  if (count > 0) {
    throw new Error(
      `Cannot delete this category because it is currently used by ${count} product(s). Please reassign or remove those products first.`
    );
  }

  const { error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function getAnnouncements(): Promise<Announcement[]> {
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    throw new Error(error.message);
  }

  return (data as Announcement[]) || [];
}

export async function createAnnouncement(payload: {
  text: string;
  is_active?: boolean;
}): Promise<Announcement> {
  const { data, error } = await supabase
    .from("announcements")
    .insert({
      text: payload.text.trim(),
      is_active: payload.is_active ?? true,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Announcement;
}

export async function updateAnnouncement(
  id: string,
  payload: { text?: string; is_active?: boolean }
): Promise<Announcement> {
  const updates: { text?: string; is_active?: boolean } = {};
  if (payload.text !== undefined) {
    updates.text = payload.text.trim();
  }
  if (payload.is_active !== undefined) {
    updates.is_active = payload.is_active;
  }

  const { data, error } = await supabase
    .from("announcements")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Announcement;
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const { error } = await supabase
    .from("announcements")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function getHighlightBadges(): Promise<HighlightBadge[]> {
  const { data, error } = await supabase
    .from("highlight_badges")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    throw new Error(error.message);
  }

  return (data as HighlightBadge[]) || [];
}

export async function createHighlightBadge(payload: {
  name: string;
  image_url: string;
}): Promise<HighlightBadge> {
  const { data, error } = await supabase
    .from("highlight_badges")
    .insert({
      name: payload.name.trim(),
      image_url: payload.image_url,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as HighlightBadge;
}

export async function updateHighlightBadge(
  id: string,
  payload: { name?: string; image_url?: string }
): Promise<HighlightBadge> {
  const updates: { name?: string; image_url?: string } = {};
  if (payload.name !== undefined) {
    updates.name = payload.name.trim();
  }
  if (payload.image_url !== undefined) {
    updates.image_url = payload.image_url;
  }

  const { data, error } = await supabase
    .from("highlight_badges")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as HighlightBadge;
}

async function countHighlightBadgeUsage(badgeId: string): Promise<number> {
  const [itemsRes, hampersRes] = await Promise.all([
    supabase
      .from("items")
      .select("id", { count: "exact", head: true })
      .contains("highlight_badge_ids", [badgeId]),
    supabase
      .from("hampers")
      .select("id", { count: "exact", head: true })
      .contains("highlight_badge_ids", [badgeId]),
  ]);

  if (itemsRes.error) {
    throw new Error(itemsRes.error.message);
  }
  if (hampersRes.error) {
    throw new Error(hampersRes.error.message);
  }

  return (itemsRes.count || 0) + (hampersRes.count || 0);
}

export async function getHighlightBadgeUsageCounts(): Promise<Record<string, number>> {
  const [itemsRes, hampersRes] = await Promise.all([
    supabase.from("items").select("highlight_badge_ids"),
    supabase.from("hampers").select("highlight_badge_ids"),
  ]);

  if (itemsRes.error) {
    throw new Error(itemsRes.error.message);
  }
  if (hampersRes.error) {
    throw new Error(hampersRes.error.message);
  }

  const counts: Record<string, number> = {};
  const rows = [
    ...((itemsRes.data as Array<{ highlight_badge_ids?: string[] | null }>) || []),
    ...((hampersRes.data as Array<{ highlight_badge_ids?: string[] | null }>) || []),
  ];

  rows.forEach((row) => {
    if (Array.isArray(row.highlight_badge_ids)) {
      row.highlight_badge_ids.forEach((badgeId) => {
        if (badgeId) {
          counts[badgeId] = (counts[badgeId] || 0) + 1;
        }
      });
    }
  });

  return counts;
}

export async function deleteHighlightBadge(id: string): Promise<void> {
  const count = await countHighlightBadgeUsage(id);
  if (count > 0) {
    throw new Error(
      `Cannot delete this badge because it is currently used by ${count} product(s). Please remove it from those products first.`
    );
  }

  const { error } = await supabase
    .from("highlight_badges")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function getItems({
  page = 1,
  pageSize = 20,
  search = "",
  categoryId = "",
}: {
  page?: number;
  pageSize?: number;
  search?: string;
  categoryId?: string;
} = {}): Promise<PaginatedResponse<Item>> {
  const from = (page - 1) * pageSize;
  const to = page * pageSize - 1;

  let query = supabase
    .from("items")
    .select("*", { count: "exact" });

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    query = query.ilike("name", `%${trimmedSearch}%`);
  }

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  return {
    data: (data as Item[]) || [],
    total: count || 0,
  };
}

export async function createItem(payload: {
  name: string;
  description?: string | null;
  price: number;
  offer_price?: number | null;
  category_id?: string | null;
  highlight_badge_ids?: string[];
  images?: string[];
  in_stock?: boolean;
}): Promise<Item> {
  const { data, error } = await supabase
    .from("items")
    .insert({
      name: payload.name.trim(),
      description: payload.description ? payload.description.trim() : null,
      price: Number(payload.price ?? 0),
      offer_price:
        payload.offer_price !== undefined && payload.offer_price !== null
          ? Number(payload.offer_price)
          : null,
      category_id: payload.category_id || null,
      highlight_badge_ids: payload.highlight_badge_ids || [],
      images: (payload.images || []).slice(0, 3),
      in_stock: payload.in_stock ?? true,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Item;
}

export async function updateItem(
  id: string,
  payload: {
    name?: string;
    description?: string | null;
    price?: number;
    offer_price?: number | null;
    category_id?: string | null;
    highlight_badge_ids?: string[];
    images?: string[];
    in_stock?: boolean;
  }
): Promise<Item> {
  const updates: {
    name?: string;
    description?: string | null;
    price?: number;
    offer_price?: number | null;
    category_id?: string | null;
    highlight_badge_ids?: string[];
    images?: string[];
    in_stock?: boolean;
  } = {};

  if (payload.name !== undefined) updates.name = payload.name.trim();
  if (payload.description !== undefined) {
    updates.description = payload.description ? payload.description.trim() : null;
  }
  if (payload.price !== undefined) updates.price = Number(payload.price);
  if (payload.offer_price !== undefined) {
    updates.offer_price =
      payload.offer_price !== null ? Number(payload.offer_price) : null;
  }
  if (payload.category_id !== undefined) {
    updates.category_id = payload.category_id || null;
  }
  if (payload.highlight_badge_ids !== undefined) {
    updates.highlight_badge_ids = payload.highlight_badge_ids || [];
  }
  if (payload.images !== undefined) {
    updates.images = payload.images.slice(0, 3);
  }
  if (payload.in_stock !== undefined) {
    updates.in_stock = Boolean(payload.in_stock);
  }

  const { data, error } = await supabase
    .from("items")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Item;
}

export async function updateItemStock(
  id: string,
  inStock: boolean
): Promise<void> {
  const { error } = await supabase
    .from("items")
    .update({ in_stock: inStock })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteItem(id: string): Promise<void> {
  const { error } = await supabase
    .from("items")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function getAllItems(): Promise<Item[]> {
  const { data, error } = await supabase
    .from("items")
    .select("id, name, description, price, offer_price, images, in_stock")
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    throw new Error(error.message);
  }

  return (data as Item[]) || [];
}

export async function getHampers({
  page = 1,
  pageSize = 20,
  search = "",
  categoryId = "",
  badgeId = "",
  inStock = null,
}: {
  page?: number;
  pageSize?: number;
  search?: string;
  categoryId?: string;
  badgeId?: string;
  inStock?: boolean | null;
} = {}): Promise<PaginatedResponse<Hamper>> {
  const from = (page - 1) * pageSize;
  const to = page * pageSize - 1;

  let query = supabase
    .from("hampers")
    .select("*", { count: "exact" });

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    query = query.ilike("name", `%${trimmedSearch}%`);
  }

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  if (badgeId) {
    query = query.contains("highlight_badge_ids", [badgeId]);
  }

  if (inStock !== null && inStock !== undefined) {
    query = query.eq("in_stock", inStock);
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  return {
    data: (data as Hamper[]) || [],
    total: count || 0,
  };
}

export async function updateHamperStock(
  id: string,
  inStock: boolean
): Promise<Hamper> {
  const { data, error } = await supabase
    .from("hampers")
    .update({ in_stock: inStock })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Hamper;
}

export async function getHamperById(id: string): Promise<Hamper> {
  const { data, error } = await supabase
    .from("hampers")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Hamper;
}

export async function createHamper(
  payload: Omit<Hamper, "id" | "created_at">
): Promise<Hamper> {
  const { data, error } = await supabase
    .from("hampers")
    .insert({
      name: payload.name.trim(),
      category_id: payload.category_id || null,
      highlight_badge_ids: payload.highlight_badge_ids || [],
      in_stock: Boolean(payload.in_stock),
      service_charge: Number(payload.service_charge ?? 0),
      items_total: Number(payload.items_total ?? 0),
      total_price: Number(payload.total_price ?? 0),
      short_description: payload.short_description ? payload.short_description.trim() : null,
      item_ids: payload.item_ids || [],
      images: (payload.images || []).slice(0, 4),
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Hamper;
}

export async function updateHamper(
  id: string,
  payload: Partial<Omit<Hamper, "id" | "created_at">>
): Promise<Hamper> {
  const updates: Partial<Omit<Hamper, "id" | "created_at">> = {};

  if (payload.name !== undefined) updates.name = payload.name.trim();
  if (payload.category_id !== undefined) updates.category_id = payload.category_id || null;
  if (payload.highlight_badge_ids !== undefined) {
    updates.highlight_badge_ids = payload.highlight_badge_ids || [];
  }
  if (payload.in_stock !== undefined) updates.in_stock = Boolean(payload.in_stock);
  if (payload.service_charge !== undefined) {
    updates.service_charge = Number(payload.service_charge ?? 0);
  }
  if (payload.items_total !== undefined) updates.items_total = Number(payload.items_total ?? 0);
  if (payload.total_price !== undefined) updates.total_price = Number(payload.total_price ?? 0);
  if (payload.short_description !== undefined) {
    updates.short_description = payload.short_description
      ? payload.short_description.trim()
      : null;
  }
  if (payload.item_ids !== undefined) updates.item_ids = payload.item_ids || [];
  if (payload.images !== undefined) updates.images = payload.images.slice(0, 4);

  const { data, error } = await supabase
    .from("hampers")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Hamper;
}

export async function deleteHamper(id: string): Promise<void> {
  const { error } = await supabase
    .from("hampers")
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function getProfiles({
  page = 1,
  pageSize = 20,
  search = "",
}: {
  page?: number;
  pageSize?: number;
  search?: string;
} = {}): Promise<PaginatedResponse<Profile>> {
  const from = (page - 1) * pageSize;
  const to = page * pageSize - 1;

  const { data: sessionData } = await supabase.auth.getSession();
  const currentAdminEmail = sessionData.session?.user?.email
    ?.trim()
    .toLowerCase();

  const adminEmails = Array.from(
    new Set(
      [...getAllowedAdminEmails(), currentAdminEmail].filter(
        (email): email is string => Boolean(email)
      )
    )
  );

  let query = supabase
    .from("profiles")
    .select("id, email, is_blocked", { count: "exact" });

  if (adminEmails.length > 0) {
    const quotedList = adminEmails
      .map((email) => `"${email.replace(/"/g, '\\"')}"`)
      .join(",");
    query = query.not("email", "in", `(${quotedList})`);
  }

  const trimmedSearch = search.trim();
  if (trimmedSearch) {
    query = query.ilike("email", `%${trimmedSearch}%`);
  }

  const { data, error, count } = await query
    .order("email", { ascending: true })
    .range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  return {
    data: (data as Profile[]) || [],
    total: count || 0,
  };
}

export async function updateProfileBlockStatus(
  id: string,
  isBlocked: boolean
): Promise<void> {
  const { error } = await supabase
    .from("profiles")
    .update({ is_blocked: isBlocked })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}

export async function getOrders({
  page = 1,
  pageSize = 20,
  startDate = "",
  endDate = "",
  paymentStatus = "",
  orderStatus = "",
}: {
  page?: number;
  pageSize?: number;
  startDate?: string;
  endDate?: string;
  paymentStatus?: string;
  orderStatus?: string;
} = {}): Promise<PaginatedResponse<Order>> {
  const from = (page - 1) * pageSize;
  const to = page * pageSize - 1;

  let query = supabase
    .from("orders")
    .select("*", { count: "exact" });

  if (startDate) {
    query = query.gte("expected_delivery", startDate);
  }

  if (endDate) {
    query = query.lte("expected_delivery", endDate);
  }

  if (paymentStatus && paymentStatus !== "all") {
    query = query.ilike("payment_status", paymentStatus);
  }

  if (orderStatus && orderStatus !== "all") {
    query = query.ilike("order_status", orderStatus);
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) {
    throw new Error(error.message);
  }

  return {
    data: (data as Order[]) || [],
    total: count || 0,
  };
}

export async function getOrderById(id: string): Promise<Order> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Order;
}

export async function updateOrderStatus(
  id: string,
  orderStatus: string
): Promise<void> {
  const { error } = await supabase
    .from("orders")
    .update({ order_status: orderStatus })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
}
