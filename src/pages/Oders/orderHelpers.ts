import type { Order, OrderItem } from "../../types/database";

export const DEFAULT_ORDER_PLACEHOLDER =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><rect width='64' height='64' rx='8' fill='%23f3f4f6'/><text x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-family='sans-serif' font-size='10'>No Img</text></svg>";

export const ORDER_STATUS_LIST = [
  "placed",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export const ORDER_STATUS_OPTIONS = ORDER_STATUS_LIST.map((status) => ({
  label: status.charAt(0).toUpperCase() + status.slice(1),
  value: status,
}));

export const ORDER_STATUS_FILTER_OPTIONS = [
  { label: "All Order Status", value: "all" },
  ...ORDER_STATUS_OPTIONS,
];

export const PAYMENT_STATUS_FILTER_OPTIONS = [
  { label: "All Payments", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
];

export const normalizeOrderStatus = (status?: string | null): string => {
  const normalized = String(status || "").trim().toLowerCase();
  const matched = ORDER_STATUS_LIST.find((s) => s === normalized);
  return matched || "placed";
};

export const getOrderStatusColor = (status?: string | null): string => {
  switch (normalizeOrderStatus(status)) {
    case "confirmed":
      return "blue";
    case "packed":
      return "purple";
    case "shipped":
      return "cyan";
    case "delivered":
      return "green";
    case "cancelled":
      return "red";
    default:
      return "gold";
  }
};

export const getPaymentStatusColor = (status?: string | null): string => {
  const normalized = String(status || "").trim().toLowerCase();
  if (normalized === "paid" || normalized === "captured" || normalized === "success") {
    return "green";
  }
  if (normalized === "failed" || normalized === "refunded") {
    return "red";
  }
  return "orange";
};

export const formatINR = (amount?: number | null): string =>
  `₹${Number(amount ?? 0).toLocaleString("en-IN")}`;

export const formatDateTime = (value?: string | null): string => {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const parseOrderItems = (rawItems: Order["items"]): OrderItem[] => {
  if (Array.isArray(rawItems)) return rawItems;
  if (typeof rawItems === "string") {
    try {
      const parsed = JSON.parse(rawItems);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

export const getItemTitle = (item: { name?: string; title?: string }): string =>
  item.name || item.title || "Item";
