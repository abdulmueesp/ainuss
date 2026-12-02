export interface TownRecord {
  id: string;
  name: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
}

export interface SubcategoryRecord {
  id: string;
  name: string;
  categoryId: string;
  category?: {
    id: string;
    name: string;
  };
}

export interface HighlightBadgeRecord {
  id: string;
  name: string;
  image: string;
}

export interface ItemRecord {
  id: string;
  name: string;
  description: string;
  price: number;
  offerPrice?: number | null;
  images: string[];
}

export interface OrderRecord {
  id: string;
  username: string;
  name: string;
  price: number;
  description: string;
  paymentId: string;
  images: string[];
}

export interface UserRecord {
  id: string;
  userId: string;
  email: string;
}

export interface BoxChecklistItem {
  itemId?: string;
  label: string;
  price?: number;
  image?: string;
  checked?: boolean;
}

export interface ServiceItemRecord {
  name: string;
}

export interface RelationRef {
  id: string;
  name: string;
}

export interface ServiceRecord {
  id: string;
  productTitle: string;
  serviceName?: string;
  slug?: string;
  category: RelationRef | null;
  highlightBadges?: HighlightBadgeRecord[];
  serviceCharge: number;
  sellingPrice?: number;
  slashedMrp?: number | null;
  productImages?: string[];
  whatsInsideBox?: BoxChecklistItem[];
  shortDescription?: string;
  inStock: boolean;
  subcategory?: RelationRef | null;
  town?: RelationRef | null;
  phoneNumber?: string;
  whatsappNumber?: string;
  address?: string;
  latitude?: string | null;
  longitude?: string | null;
  website?: string | null;
  instagramLink?: string | null;
  status: boolean;
  verified: boolean;
  is24Hour: boolean;
  openingTime?: string | null;
  closingTime?: string | null;
  leaveDays?: string[] | null;
  logo?: string | null;
  galleryImages?: string[];
  serviceItems?: ServiceItemRecord[] | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export type ServicePayload = Omit<
  ServiceRecord,
  "id" | "category" | "subcategory" | "town" | "highlightBadges"
> & {
  category?: RelationRef | string | null;
  highlightBadges?: Array<HighlightBadgeRecord | string>;
  subcategory?: RelationRef | string | null;
  town?: RelationRef | string | null;
};

const STORAGE_KEYS = {
  TOWNS: "crafty_admin_towns",
  CATEGORIES: "crafty_admin_categories",
  SUBCATEGORIES: "crafty_admin_subcategories",
  HIGHLIGHT_BADGES: "crafty_admin_highlight_badges",
  SERVICES: "crafty_admin_services",
  ITEMS: "crafty_admin_items",
  ORDERS: "crafty_admin_orders",
  USERS: "crafty_admin_users",
} as const;

const SEED_TOWNS: TownRecord[] = [
  { id: "town-1", name: "Downtown Center" },
  { id: "town-2", name: "North Market" },
  { id: "town-3", name: "West Bay" },
  { id: "town-4", name: "East Plaza" },
  { id: "town-5", name: "South Park" },
];

const SEED_CATEGORIES: CategoryRecord[] = [
  { id: "cat-1", name: "Handmade Crafts" },
  { id: "cat-2", name: "Home Decor" },
  { id: "cat-3", name: "Woodworking" },
  { id: "cat-4", name: "Textiles & Apparel" },
  { id: "cat-5", name: "Pottery & Ceramics" },
];

const SEED_SUBCATEGORIES: SubcategoryRecord[] = [
  { id: "sub-1", name: "Custom Candles", categoryId: "cat-1" },
  { id: "sub-2", name: "Paper Art", categoryId: "cat-1" },
  { id: "sub-3", name: "Wall Hangings", categoryId: "cat-2" },
  { id: "sub-4", name: "Table Lamps", categoryId: "cat-2" },
  { id: "sub-5", name: "Carved Furniture", categoryId: "cat-3" },
  { id: "sub-6", name: "Handwoven Scarves", categoryId: "cat-4" },
  { id: "sub-7", name: "Glazed Vases", categoryId: "cat-5" },
];

const makeBadgeSvg = (bg: string, label: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="14" fill="${bg}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="14">${label}</text></svg>`
  )}`;

const SEED_HIGHLIGHT_BADGES: HighlightBadgeRecord[] = [
  { id: "badge-1", name: "Best Seller", image: makeBadgeSvg("#007575", "BEST") },
  { id: "badge-2", name: "100% Handmade", image: makeBadgeSvg("#d97706", "CRAFT") },
  { id: "badge-3", name: "Eco Friendly", image: makeBadgeSvg("#16a34a", "ECO") },
  { id: "badge-4", name: "New Arrival", image: makeBadgeSvg("#2563eb", "NEW") },
];

const SEED_ITEMS: ItemRecord[] = [
  {
    id: "item-1",
    name: "Beeswax Candle Tin",
    description: "Hand-poured natural beeswax candle in a reusable matte travel tin.",
    price: 299,
    offerPrice: 249,
    images: [makeBadgeSvg("#007575", "ITEM 1")],
  },
  {
    id: "item-2",
    name: "Woven Jute Coaster Set",
    description: "Set of 4 braided organic jute coasters finished with stitched edges.",
    price: 499,
    offerPrice: 399,
    images: [makeBadgeSvg("#35D18B", "ITEM 2")],
  },
  {
    id: "item-3",
    name: "Ceramic Espresso Cup",
    description: "Small-batch speckled stoneware cup glazed for daily espresso use.",
    price: 349,
    offerPrice: 299,
    images: [makeBadgeSvg("#2563eb", "ITEM 3")],
  },
];

const SEED_ORDERS: OrderRecord[] = [
  {
    id: "ord-1",
    username: "Ayesha Khan",
    name: "Artisan Soy Candle Gift Set",
    price: 948,
    description: "Includes Beeswax Candle Tin + Woven Jute Coaster Set with gift wrap.",
    paymentId: "pay_P9xK2mQ8vN1a",
    images: [makeBadgeSvg("#007575", "ORD 1"), makeBadgeSvg("#35D18B", "BOX 1")],
  },
  {
    id: "ord-2",
    username: "Rahul Menon",
    name: "Hand-Carved Oak Serving Tray",
    price: 699,
    description: "Custom oak tray order with beeswax polish and Woven Jute Coaster Set.",
    paymentId: "pay_R4tL7wZ3cB8e",
    images: [makeBadgeSvg("#b45309", "ORD 2")],
  },
  {
    id: "ord-3",
    username: "Sneha Nair",
    name: "Glazed Ceramic Ribbed Vase",
    price: 449,
    description: "Matte sage ceramic vase packed with Ceramic Espresso Cup.",
    paymentId: "pay_M6nV1yH5dK9p",
    images: [makeBadgeSvg("#2563eb", "ORD 3")],
  },
];

const SEED_USERS: UserRecord[] = [
  { id: "usr-1", userId: "USR-1001", email: "ayesha.khan@example.com" },
  { id: "usr-2", userId: "USR-1002", email: "rahul.menon@example.com" },
  { id: "usr-3", userId: "USR-1003", email: "sneha.nair@example.com" },
  { id: "usr-4", userId: "USR-1004", email: "arjun.das@example.com" },
];

const makeProductSvg = (bg: string, title: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><rect width="240" height="240" rx="18" fill="${bg}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="18">${title}</text></svg>`
  )}`;

const SEED_SERVICES: StoredServiceRecord[] = [
  {
    id: "srv-1",
    productTitle: "Artisan Soy Candle Gift Set",
    serviceName: "Artisan Soy Candle Gift Set",
    category: "cat-1",
    highlightBadges: ["badge-1", "badge-2"],
    serviceCharge: 150,
    productImages: [makeProductSvg("#007575", "Soy Candle Set")],
    whatsInsideBox: [
      { itemId: "item-1", label: "Beeswax Candle Tin", price: 299, checked: true },
      { itemId: "item-2", label: "Woven Jute Coaster Set", price: 499, checked: true },
    ],
    shortDescription: "Hand-poured natural soy wax candle gift box with calming lavender and vanilla notes.",
    inStock: true,
    status: true,
    verified: true,
    is24Hour: false,
  },
  {
    id: "srv-2",
    productTitle: "Hand-Carved Oak Serving Tray",
    serviceName: "Hand-Carved Oak Serving Tray",
    category: "cat-3",
    highlightBadges: ["badge-2", "badge-3"],
    serviceCharge: 200,
    productImages: [makeProductSvg("#b45309", "Oak Tray")],
    whatsInsideBox: [
      { itemId: "item-2", label: "Woven Jute Coaster Set", price: 499, checked: true },
    ],
    shortDescription: "Sustainably sourced solid oak serving tray finished with food-safe natural oil.",
    inStock: true,
    status: true,
    verified: true,
    is24Hour: false,
  },
  {
    id: "srv-3",
    productTitle: "Glazed Ceramic Ribbed Vase",
    serviceName: "Glazed Ceramic Ribbed Vase",
    category: "cat-5",
    highlightBadges: ["badge-4"],
    serviceCharge: 100,
    productImages: [makeProductSvg("#2563eb", "Ceramic Vase")],
    whatsInsideBox: [
      { itemId: "item-3", label: "Ceramic Espresso Cup", price: 349, checked: true },
    ],
    shortDescription: "Wheel-thrown stoneware vase with a matte sage glaze, ideal for dried or fresh florals.",
    inStock: false,
    status: false,
    verified: false,
    is24Hour: false,
  },
];

const generateId = (prefix: string): string => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
};

function readCollection<T>(key: string, seed: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      localStorage.setItem(key, JSON.stringify(seed));
      return [...seed];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...seed];
  } catch (err) {
    console.error(`Failed to read ${key} from localStorage`, err);
    return [...seed];
  }
}

function writeCollection<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function paginate<T>(items: T[], page = 1, pageSize = 10) {
  const start = (page - 1) * pageSize;
  return {
    data: items.slice(start, start + pageSize),
    total: items.length,
  };
}

// ---------------- TOWNS ----------------
export function getTowns(params?: { page?: number; pageSize?: number; search?: string }) {
  const all = readCollection<TownRecord>(STORAGE_KEYS.TOWNS, SEED_TOWNS);
  const search = params?.search?.trim().toLowerCase() || "";
  const filtered = search
    ? all.filter((item) => item.name.toLowerCase().includes(search))
    : all;
  return paginate(filtered, params?.page ?? 1, params?.pageSize ?? 10);
}

export function createTown(payload: { name: string }): TownRecord {
  const all = readCollection<TownRecord>(STORAGE_KEYS.TOWNS, SEED_TOWNS);
  const record: TownRecord = {
    id: generateId("town"),
    name: payload.name.trim(),
  };
  writeCollection(STORAGE_KEYS.TOWNS, [record, ...all]);
  return record;
}

export function updateTown(id: string, payload: { name: string }): TownRecord {
  const all = readCollection<TownRecord>(STORAGE_KEYS.TOWNS, SEED_TOWNS);
  let updated: TownRecord | null = null;
  const next = all.map((item) => {
    if (item.id === id) {
      updated = { ...item, name: payload.name.trim() };
      return updated;
    }
    return item;
  });
  if (!updated) throw new Error("Town not found");
  writeCollection(STORAGE_KEYS.TOWNS, next);
  return updated;
}

export function deleteTown(id: string): void {
  const all = readCollection<TownRecord>(STORAGE_KEYS.TOWNS, SEED_TOWNS);
  writeCollection(
    STORAGE_KEYS.TOWNS,
    all.filter((item) => item.id !== id)
  );
}

// ---------------- CATEGORIES ----------------
export function getCategories(params?: { page?: number; pageSize?: number; search?: string }) {
  const all = readCollection<CategoryRecord>(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  const search = params?.search?.trim().toLowerCase() || "";
  const filtered = search
    ? all.filter((item) => item.name.toLowerCase().includes(search))
    : all;
  return paginate(filtered, params?.page ?? 1, params?.pageSize ?? 10);
}

export function createCategory(payload: { name: string }): CategoryRecord {
  const all = readCollection<CategoryRecord>(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  const record: CategoryRecord = {
    id: generateId("cat"),
    name: payload.name.trim(),
  };
  writeCollection(STORAGE_KEYS.CATEGORIES, [record, ...all]);
  return record;
}

export function updateCategory(id: string, payload: { name: string }): CategoryRecord {
  const all = readCollection<CategoryRecord>(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  let updated: CategoryRecord | null = null;
  const next = all.map((item) => {
    if (item.id === id) {
      updated = { ...item, name: payload.name.trim() };
      return updated;
    }
    return item;
  });
  if (!updated) throw new Error("Category not found");
  writeCollection(STORAGE_KEYS.CATEGORIES, next);
  return updated;
}

export function deleteCategory(id: string): void {
  const all = readCollection<CategoryRecord>(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  writeCollection(
    STORAGE_KEYS.CATEGORIES,
    all.filter((item) => item.id !== id)
  );
}

// ---------------- SUBCATEGORIES ----------------
function hydrateSubcategories(items: SubcategoryRecord[]): SubcategoryRecord[] {
  const categories = readCollection<CategoryRecord>(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  return items.map((sub) => {
    const cat = categoryMap.get(sub.categoryId);
    return {
      ...sub,
      category: cat ? { id: cat.id, name: cat.name } : sub.category,
    };
  });
}

export function getSubcategories(params?: { page?: number; pageSize?: number; search?: string }) {
  const raw = readCollection<SubcategoryRecord>(STORAGE_KEYS.SUBCATEGORIES, SEED_SUBCATEGORIES);
  const hydrated = hydrateSubcategories(raw);
  const search = params?.search?.trim().toLowerCase() || "";
  const filtered = search
    ? hydrated.filter(
        (item) =>
          item.name.toLowerCase().includes(search) ||
          (item.category?.name || "").toLowerCase().includes(search)
      )
    : hydrated;
  return paginate(filtered, params?.page ?? 1, params?.pageSize ?? 10);
}

export function getSubcategoriesByCategory(categoryId: string): SubcategoryRecord[] {
  const raw = readCollection<SubcategoryRecord>(STORAGE_KEYS.SUBCATEGORIES, SEED_SUBCATEGORIES);
  const hydrated = hydrateSubcategories(raw);
  return hydrated.filter((item) => item.categoryId === categoryId);
}

export function createSubcategories(payload: {
  categoryId: string;
  names: string[];
}): SubcategoryRecord[] {
  const all = readCollection<SubcategoryRecord>(STORAGE_KEYS.SUBCATEGORIES, SEED_SUBCATEGORIES);
  const newRecords: SubcategoryRecord[] = payload.names
    .map((n) => n.trim())
    .filter(Boolean)
    .map((name) => ({
      id: generateId("sub"),
      name,
      categoryId: payload.categoryId,
    }));
  writeCollection(STORAGE_KEYS.SUBCATEGORIES, [...newRecords, ...all]);
  return hydrateSubcategories(newRecords);
}

export function updateSubcategory(
  id: string,
  payload: { categoryId: string; name: string }
): SubcategoryRecord {
  const all = readCollection<SubcategoryRecord>(STORAGE_KEYS.SUBCATEGORIES, SEED_SUBCATEGORIES);
  let updated: SubcategoryRecord | null = null;
  const next = all.map((item) => {
    if (item.id === id) {
      updated = {
        ...item,
        categoryId: payload.categoryId,
        name: payload.name.trim(),
      };
      return updated;
    }
    return item;
  });
  if (!updated) throw new Error("Subcategory not found");
  writeCollection(STORAGE_KEYS.SUBCATEGORIES, next);
  return hydrateSubcategories([updated])[0];
}

export function deleteSubcategory(id: string): void {
  const all = readCollection<SubcategoryRecord>(STORAGE_KEYS.SUBCATEGORIES, SEED_SUBCATEGORIES);
  writeCollection(
    STORAGE_KEYS.SUBCATEGORIES,
    all.filter((item) => item.id !== id)
  );
}

// ---------------- HIGHLIGHT BADGES ----------------
export function getHighlightBadges(params?: {
  page?: number;
  pageSize?: number;
  search?: string;
}) {
  const all = readCollection<HighlightBadgeRecord>(
    STORAGE_KEYS.HIGHLIGHT_BADGES,
    SEED_HIGHLIGHT_BADGES
  );
  const search = params?.search?.trim().toLowerCase() || "";
  const filtered = search
    ? all.filter((item) => item.name.toLowerCase().includes(search))
    : all;
  return paginate(filtered, params?.page ?? 1, params?.pageSize ?? 10);
}

export function createHighlightBadge(payload: {
  name: string;
  image: string;
}): HighlightBadgeRecord {
  const all = readCollection<HighlightBadgeRecord>(
    STORAGE_KEYS.HIGHLIGHT_BADGES,
    SEED_HIGHLIGHT_BADGES
  );
  const record: HighlightBadgeRecord = {
    id: generateId("badge"),
    name: payload.name.trim(),
    image: payload.image,
  };
  writeCollection(STORAGE_KEYS.HIGHLIGHT_BADGES, [record, ...all]);
  return record;
}

export function updateHighlightBadge(
  id: string,
  payload: { name: string; image: string }
): HighlightBadgeRecord {
  const all = readCollection<HighlightBadgeRecord>(
    STORAGE_KEYS.HIGHLIGHT_BADGES,
    SEED_HIGHLIGHT_BADGES
  );
  let updated: HighlightBadgeRecord | null = null;
  const next = all.map((item) => {
    if (item.id === id) {
      updated = {
        ...item,
        name: payload.name.trim(),
        image: payload.image,
      };
      return updated;
    }
    return item;
  });
  if (!updated) throw new Error("Highlight badge not found");
  writeCollection(STORAGE_KEYS.HIGHLIGHT_BADGES, next);
  return updated;
}

export function deleteHighlightBadge(id: string): void {
  const all = readCollection<HighlightBadgeRecord>(
    STORAGE_KEYS.HIGHLIGHT_BADGES,
    SEED_HIGHLIGHT_BADGES
  );
  writeCollection(
    STORAGE_KEYS.HIGHLIGHT_BADGES,
    all.filter((item) => item.id !== id)
  );
}

// ---------------- ITEMS ----------------
export function getItems(params?: {
  page?: number;
  pageSize?: number;
  search?: string;
}) {
  const all = readCollection<ItemRecord>(STORAGE_KEYS.ITEMS, SEED_ITEMS).map((item) => ({
    ...item,
    price: Number(item.price ?? 0),
    offerPrice:
      item.offerPrice !== undefined && item.offerPrice !== null
        ? Number(item.offerPrice)
        : null,
  }));
  const search = params?.search?.trim().toLowerCase() || "";
  const filtered = search
    ? all.filter(
        (item) =>
          item.name.toLowerCase().includes(search) ||
          item.description.toLowerCase().includes(search)
      )
    : all;
  return paginate(filtered, params?.page ?? 1, params?.pageSize ?? 10);
}

export function createItem(payload: {
  name: string;
  description: string;
  price: number;
  offerPrice?: number | null;
  images: string[];
}): ItemRecord {
  const all = readCollection<ItemRecord>(STORAGE_KEYS.ITEMS, SEED_ITEMS);
  const record: ItemRecord = {
    id: generateId("item"),
    name: payload.name.trim(),
    description: payload.description.trim(),
    price: Number(payload.price ?? 0),
    offerPrice:
      payload.offerPrice !== undefined && payload.offerPrice !== null
        ? Number(payload.offerPrice)
        : null,
    images: (payload.images || []).slice(0, 2),
  };
  writeCollection(STORAGE_KEYS.ITEMS, [record, ...all]);
  return record;
}

export function updateItem(
  id: string,
  payload: {
    name: string;
    description: string;
    price: number;
    offerPrice?: number | null;
    images: string[];
  }
): ItemRecord {
  const all = readCollection<ItemRecord>(STORAGE_KEYS.ITEMS, SEED_ITEMS);
  let updated: ItemRecord | null = null;
  const next = all.map((item) => {
    if (item.id === id) {
      updated = {
        ...item,
        name: payload.name.trim(),
        description: payload.description.trim(),
        price: Number(payload.price ?? 0),
        offerPrice:
          payload.offerPrice !== undefined && payload.offerPrice !== null
            ? Number(payload.offerPrice)
            : null,
        images: (payload.images || []).slice(0, 2),
      };
      return updated;
    }
    return item;
  });
  if (!updated) throw new Error("Item not found");
  writeCollection(STORAGE_KEYS.ITEMS, next);
  return updated;
}

export function deleteItem(id: string): void {
  const all = readCollection<ItemRecord>(STORAGE_KEYS.ITEMS, SEED_ITEMS);
  writeCollection(
    STORAGE_KEYS.ITEMS,
    all.filter((item) => item.id !== id)
  );
}

// ---------------- ORDERS ----------------
export function getOrders(params?: {
  page?: number;
  pageSize?: number;
  search?: string;
}) {
  const all = readCollection<OrderRecord>(STORAGE_KEYS.ORDERS, SEED_ORDERS).map((order) => ({
    ...order,
    username: order.username || "Customer",
    price: Number(order.price ?? 0),
    images: Array.isArray(order.images) ? order.images : [],
  }));
  const search = params?.search?.trim().toLowerCase() || "";
  const filtered = search
    ? all.filter(
        (order) =>
          order.username.toLowerCase().includes(search) ||
          order.name.toLowerCase().includes(search) ||
          order.description.toLowerCase().includes(search) ||
          order.paymentId.toLowerCase().includes(search)
      )
    : all;
  return paginate(filtered, params?.page ?? 1, params?.pageSize ?? 10);
}

export function deleteOrder(id: string): void {
  const all = readCollection<OrderRecord>(STORAGE_KEYS.ORDERS, SEED_ORDERS);
  writeCollection(
    STORAGE_KEYS.ORDERS,
    all.filter((order) => order.id !== id)
  );
}

// ---------------- USERS ----------------
export function getUsers(params?: {
  page?: number;
  pageSize?: number;
  search?: string;
}) {
  const all = readCollection<UserRecord>(STORAGE_KEYS.USERS, SEED_USERS);
  const search = params?.search?.trim().toLowerCase() || "";
  const filtered = search
    ? all.filter(
        (user) =>
          user.userId.toLowerCase().includes(search) ||
          user.email.toLowerCase().includes(search)
      )
    : all;
  return paginate(filtered, params?.page ?? 1, params?.pageSize ?? 10);
}

export function deleteUser(id: string): void {
  const all = readCollection<UserRecord>(STORAGE_KEYS.USERS, SEED_USERS);
  writeCollection(
    STORAGE_KEYS.USERS,
    all.filter((user) => user.id !== id)
  );
}

// ---------------- SERVICES ----------------
function extractRelationId(val: { id?: string } | string | null | undefined): string | undefined {
  if (!val) return undefined;
  if (typeof val === "string") return val;
  if (typeof val === "object" && val.id) return val.id;
  return undefined;
}

type StoredServiceRecord = Omit<
  ServiceRecord,
  "category" | "subcategory" | "town" | "highlightBadges"
> & {
  category?: RelationRef | string | null;
  highlightBadges?: Array<HighlightBadgeRecord | string>;
  subcategory?: RelationRef | string | null;
  town?: RelationRef | string | null;
};

function hydrateServices(items: StoredServiceRecord[]): ServiceRecord[] {
  const categories = readCollection<CategoryRecord>(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  const badges = readCollection<HighlightBadgeRecord>(
    STORAGE_KEYS.HIGHLIGHT_BADGES,
    SEED_HIGHLIGHT_BADGES
  );
  const subcategories = readCollection<SubcategoryRecord>(
    STORAGE_KEYS.SUBCATEGORIES,
    SEED_SUBCATEGORIES
  );
  const towns = readCollection<TownRecord>(STORAGE_KEYS.TOWNS, SEED_TOWNS);
  const itemsList = readCollection<ItemRecord>(STORAGE_KEYS.ITEMS, SEED_ITEMS);

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const badgeMap = new Map(badges.map((b) => [b.id, b]));
  const subMap = new Map(subcategories.map((s) => [s.id, s]));
  const townMap = new Map(towns.map((t) => [t.id, t]));
  const itemMap = new Map(itemsList.map((it) => [it.id, it]));

  return items.map((srv) => {
    const catId = extractRelationId(srv.category);
    const subId = extractRelationId(srv.subcategory);
    const townId = extractRelationId(srv.town);

    const cat = catId ? catMap.get(catId) : undefined;
    const sub = subId ? subMap.get(subId) : undefined;
    const town = townId ? townMap.get(townId) : undefined;

    const hydratedBadges: HighlightBadgeRecord[] = Array.isArray(srv.highlightBadges)
      ? srv.highlightBadges
          .map((b) => {
            const bId = typeof b === "string" ? b : b?.id;
            const found = bId ? badgeMap.get(bId) : undefined;
            if (found) return found;
            if (typeof b === "object" && b?.name) return b;
            return null;
          })
          .filter((b): b is HighlightBadgeRecord => Boolean(b))
      : [];

    const resolvedTitle = srv.productTitle || srv.serviceName || "Untitled Product";
    const resolvedImages =
      srv.productImages && srv.productImages.length > 0
        ? srv.productImages
        : srv.galleryImages && srv.galleryImages.length > 0
        ? srv.galleryImages
        : srv.logo
        ? [srv.logo]
        : [];
    const resolvedInStock = typeof srv.inStock === "boolean" ? srv.inStock : !!srv.status;

    const hydratedBoxItems: BoxChecklistItem[] = Array.isArray(srv.whatsInsideBox)
      ? srv.whatsInsideBox.map((boxItem) => {
          const matched = boxItem.itemId ? itemMap.get(boxItem.itemId) : undefined;
          if (matched) {
            return {
              itemId: matched.id,
              label: matched.name,
              price: Number(matched.price ?? 0),
              image: matched.images?.[0] || boxItem.image,
              checked: boxItem.checked ?? true,
            };
          }
          return boxItem;
        })
      : [];

    return {
      ...srv,
      productTitle: resolvedTitle,
      serviceName: resolvedTitle,
      serviceCharge: Number(srv.serviceCharge ?? srv.sellingPrice ?? 0),
      sellingPrice: srv.sellingPrice !== undefined ? Number(srv.sellingPrice) : undefined,
      slashedMrp: srv.slashedMrp !== undefined && srv.slashedMrp !== null ? Number(srv.slashedMrp) : null,
      productImages: resolvedImages,
      whatsInsideBox: hydratedBoxItems,
      shortDescription: srv.shortDescription || srv.seoDescription || "",
      inStock: resolvedInStock,
      status: resolvedInStock,
      highlightBadges: hydratedBadges,
      category: cat
        ? { id: cat.id, name: cat.name }
        : srv.category && typeof srv.category === "object"
        ? srv.category
        : catId
        ? { id: catId, name: "N/A" }
        : null,
      subcategory: sub
        ? { id: sub.id, name: sub.name }
        : srv.subcategory && typeof srv.subcategory === "object"
        ? srv.subcategory
        : subId
        ? { id: subId, name: "N/A" }
        : null,
      town: town
        ? { id: town.id, name: town.name }
        : srv.town && typeof srv.town === "object"
        ? srv.town
        : townId
        ? { id: townId, name: "N/A" }
        : null,
    };
  });
}

export function getServices(params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string | null;
  highlightBadge?: string | null;
  subcategory?: string | null;
  inStock?: boolean | null;
  active?: boolean | null;
  verified?: boolean | null;
  town?: string | null;
}) {
  const raw = readCollection<StoredServiceRecord>(STORAGE_KEYS.SERVICES, SEED_SERVICES);
  const hydrated = hydrateServices(raw);

  const search = params?.search?.trim().toLowerCase() || "";
  const filtered = hydrated.filter((srv) => {
    if (search) {
      const haystacks = [
        srv.productTitle,
        srv.serviceName,
        srv.shortDescription,
        srv.category?.name,
        ...(srv.highlightBadges?.map((b) => b.name) || []),
      ]
        .filter(Boolean)
        .map((v) => String(v).toLowerCase());

      if (!haystacks.some((h) => h.includes(search))) {
        return false;
      }
    }

    if (params?.category && extractRelationId(srv.category) !== params.category) {
      return false;
    }
    if (
      params?.highlightBadge &&
      !srv.highlightBadges?.some((b) => b.id === params.highlightBadge)
    ) {
      return false;
    }
    if (params?.subcategory && extractRelationId(srv.subcategory) !== params.subcategory) {
      return false;
    }
    if (params?.town && extractRelationId(srv.town) !== params.town) {
      return false;
    }
    if (params?.inStock !== null && params?.inStock !== undefined && srv.inStock !== params.inStock) {
      return false;
    }
    if (params?.active !== null && params?.active !== undefined && srv.status !== params.active) {
      return false;
    }
    if (
      params?.verified !== null &&
      params?.verified !== undefined &&
      srv.verified !== params.verified
    ) {
      return false;
    }
    return true;
  });

  return paginate(filtered, params?.page ?? 1, params?.pageSize ?? 10);
}

export function getServiceById(id: string): ServiceRecord | null {
  const raw = readCollection<StoredServiceRecord>(STORAGE_KEYS.SERVICES, SEED_SERVICES);
  const hydrated = hydrateServices(raw);
  return hydrated.find((item) => item.id === id) || null;
}

export function createService(payload: ServicePayload): ServiceRecord {
  const raw = readCollection<StoredServiceRecord>(STORAGE_KEYS.SERVICES, SEED_SERVICES);
  const record: StoredServiceRecord = {
    ...payload,
    id: generateId("srv"),
  };
  writeCollection(STORAGE_KEYS.SERVICES, [record, ...raw]);
  return hydrateServices([record])[0];
}

export function updateService(id: string, payload: Partial<ServicePayload>): ServiceRecord {
  const raw = readCollection<StoredServiceRecord>(STORAGE_KEYS.SERVICES, SEED_SERVICES);
  let updated: StoredServiceRecord | null = null;
  const next = raw.map((item) => {
    if (item.id === id) {
      updated = { ...item, ...payload, id };
      return updated;
    }
    return item;
  });
  if (!updated) throw new Error("Product not found");
  writeCollection(STORAGE_KEYS.SERVICES, next);
  return hydrateServices([updated])[0];
}

export function deleteService(id: string): void {
  const raw = readCollection<StoredServiceRecord>(STORAGE_KEYS.SERVICES, SEED_SERVICES);
  writeCollection(
    STORAGE_KEYS.SERVICES,
    raw.filter((item) => item.id !== id)
  );
}

export function updateServiceStatus(id: string, status: boolean): ServiceRecord {
  return updateService(id, { status, inStock: status });
}

export function updateServiceVerified(id: string, verified: boolean): ServiceRecord {
  return updateService(id, { verified });
}

// ---------------- MEDIA HELPER ----------------
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

// ---------------- DASHBOARD STATS ----------------
export function getDashboardStats() {
  const rawServices = readCollection<StoredServiceRecord>(STORAGE_KEYS.SERVICES, SEED_SERVICES);
  const services = hydrateServices(rawServices);
  const categories = readCollection<CategoryRecord>(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  const badges = readCollection<HighlightBadgeRecord>(
    STORAGE_KEYS.HIGHLIGHT_BADGES,
    SEED_HIGHLIGHT_BADGES
  );
  const items = readCollection<ItemRecord>(STORAGE_KEYS.ITEMS, SEED_ITEMS);
  const orders = readCollection<OrderRecord>(STORAGE_KEYS.ORDERS, SEED_ORDERS);
  const users = readCollection<UserRecord>(STORAGE_KEYS.USERS, SEED_USERS);
  const subcategories = readCollection<SubcategoryRecord>(
    STORAGE_KEYS.SUBCATEGORIES,
    SEED_SUBCATEGORIES
  );
  const towns = readCollection<TownRecord>(STORAGE_KEYS.TOWNS, SEED_TOWNS);

  const productsByCategory = categories.map((cat) => ({
    name: cat.name,
    count: services.filter((srv) => srv.category?.id === cat.id).length,
  }));

  const badgesBreakdown = badges.map((badge) => ({
    name: badge.name,
    count: services.filter((srv) =>
      srv.highlightBadges?.some((b) => b.id === badge.id)
    ).length,
  }));

  const itemsBreakdown = items.map((item) => ({
    name: item.name,
    price: Number(item.offerPrice ?? item.price ?? 0),
  }));

  const ordersBreakdown = orders.map((order) => ({
    name: order.username || order.name,
    amount: Number(order.price ?? 0),
  }));

  const usersGrowth = users.map((user, idx) => ({
    name: user.userId,
    users: idx + 1,
  }));

  return {
    totalServices: services.length,
    inStockCount: services.filter((srv) => srv.inStock).length,
    totalCategories: categories.length,
    totalBadges: badges.length,
    totalItems: items.length,
    totalOrders: orders.length,
    totalUsers: users.length,
    totalSubcategories: subcategories.length,
    totalTowns: towns.length,
    productsByCategory,
    badgesBreakdown,
    itemsBreakdown,
    ordersBreakdown,
    usersGrowth,
  };
}
