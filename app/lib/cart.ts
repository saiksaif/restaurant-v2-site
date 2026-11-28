import type { Deal, MenuItem } from "./api";

export type StoredProductCartItem = {
  type: "product";
  id: number;
  name: string;
  category_name: string | null;
  sub_category_name: string | null;
  sale_price: number;
  discounted_sale_price: number;
  discount_percent: number;
  online_image_url: string | null;
  quantity: number;
  note: string;
};

export type StoredDealCartItem = {
  type: "deal";
  id: number;
  name: string;
  salePrice: number;
  image: string | null;
  products: Deal["products"];
  quantity: number;
  note: string;
};

export type StoredCartItem = StoredProductCartItem | StoredDealCartItem;
export type CartItemKind = StoredCartItem["type"];
export type CartNotification = {
  name: string;
  quantity: number;
};

const CART_KEY = "pfc-online-cart-v1";
const CART_CHANGE_EVENT = "pfc-cart-change";
const CART_NOTIFICATION_EVENT = "pfc-cart-notification";

export function readCart(): StoredCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

export function writeCart(items: StoredCartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CART_CHANGE_EVENT));
}

export function clearCart() {
  writeCart([]);
}

export function addProductToCart(product: MenuItem) {
  const cart = readCart();
  const existing = cart.find((item) => item.type === "product" && item.id === product.id);
  const next = existing
    ? cart.map((item) => item.type === "product" && item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
    : [...cart, {
      type: "product" as const,
      id: product.id,
      name: product.name,
      category_name: product.category_name,
      sub_category_name: product.sub_category_name,
      sale_price: product.sale_price,
      discounted_sale_price: product.discounted_sale_price,
      discount_percent: product.discount_percent,
      online_image_url: product.online_image_url,
      quantity: 1,
      note: ""
    }];
  writeCart(next);
  notifyCart({ name: product.name, quantity: quantityForItem("product", product.id, next) });
}

export function addDealToCart(deal: Deal) {
  const cart = readCart();
  const existing = cart.find((item) => item.type === "deal" && item.id === deal.id);
  const next = existing
    ? cart.map((item) => item.type === "deal" && item.id === deal.id ? { ...item, quantity: item.quantity + 1 } : item)
    : [...cart, {
      type: "deal" as const,
      id: deal.id,
      name: deal.name,
      salePrice: deal.salePrice,
      image: deal.image,
      products: deal.products,
      quantity: 1,
      note: ""
    }];
  writeCart(next);
  notifyCart({ name: deal.name, quantity: quantityForItem("deal", deal.id, next) });
}

export function changeCartItemQuantity(type: CartItemKind, id: number, delta: number) {
  const next = readCart().flatMap((item) => {
    if (item.type !== type || item.id !== id) return [item];
    const quantity = item.quantity + delta;
    return quantity > 0 ? [{ ...item, quantity }] : [];
  });
  writeCart(next);
}

export function removeCartItem(type: CartItemKind, id: number) {
  writeCart(readCart().filter((item) => item.type !== type || item.id !== id));
}

export function quantityForItem(type: CartItemKind, id: number, items = readCart()) {
  return items.find((item) => item.type === type && item.id === id)?.quantity || 0;
}

export function cartItemCount(items = readCart()) {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function cartChangeEventName() {
  return CART_CHANGE_EVENT;
}

export function cartNotificationEventName() {
  return CART_NOTIFICATION_EVENT;
}

function notifyCart(detail: CartNotification) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<CartNotification>(CART_NOTIFICATION_EVENT, { detail }));
}

function isCartItem(item: unknown): item is StoredCartItem {
  if (!item || typeof item !== "object") return false;
  const row = item as Partial<StoredCartItem>;
  return (row.type === "product" || row.type === "deal")
    && Number.isFinite(Number(row.id))
    && typeof row.name === "string"
    && Number.isFinite(Number(row.quantity))
    && Number(row.quantity) > 0;
}
