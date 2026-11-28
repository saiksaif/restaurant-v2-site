import type { MetadataRoute } from "next";
import { getDeals } from "./lib/api";
import { SITE_URL } from "./lib/seo";

const staticRoutes = [
  "",
  "/menu",
  "/about",
  "/contact",
  "/order",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const deals = await getDeals();
  const staticEntries = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === "" || route === "/menu" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/menu" ? 0.9 : 0.7,
  })) satisfies MetadataRoute.Sitemap;

  const dealEntries = deals.map((deal) => ({
    url: `${SITE_URL}/deals/${deal.slug}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: deal.isFeatured ? 0.8 : 0.7,
  })) satisfies MetadataRoute.Sitemap;

  return [...staticEntries, ...dealEntries];
}
