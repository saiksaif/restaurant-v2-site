export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://pakfrichicks.com").replace(/\/+$/, "");

export const SITE_NAME = "Pak Fri Chicks";
export const SITE_TITLE = "Pak Fri Chicks | Fried Chicken, Burgers & Fast Food in Lahore";
export const SITE_DESCRIPTION =
  "Order crispy fried chicken, zinger burgers, pizzas, fries, wraps, drinks, and value deals from Pak Fri Chicks in Lahore.";
export const SITE_KEYWORDS = [
  "Pak Fri Chicks",
  "PFC",
  "fried chicken Lahore",
  "zinger burger Lahore",
  "fast food Lahore",
  "online food delivery Lahore",
  "chicken deals Lahore"
];

export const DEFAULT_OG_IMAGE = "/pfc-fast-food-pizza-hero.png";

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
