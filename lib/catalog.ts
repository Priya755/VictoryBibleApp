import type { Product, StoreCategory } from "@/lib/products";

export type CatalogCategory = StoreCategory & {
  id: string;
  subcategories: { id: string; slug: string; name: string }[];
};

export type HomeBanner = {
  id: string;
  eyebrow: string;
  title: string;
  buttonLabel: string;
  targetUrl: string;
  imageUrl?: string | null;
  theme: string;
};

export type StoreSettings = {
  tickerMessage: string;
};

function apiUrl(path: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured");
  return `${baseUrl.replace(/\/$/, "")}${path}`;
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(apiUrl(path), { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Catalog API request failed (${response.status} ${response.statusText})`);
  }
  return response.json() as Promise<T>;
}

export function getCategories(): Promise<CatalogCategory[]> {
  return getJson<CatalogCategory[]>("/catalog/categories");
}

export function getProducts(category?: string): Promise<Product[]> {
  const query = category ? `?category=${encodeURIComponent(category)}` : "";
  return getJson<Product[]>(`/catalog/products${query}`);
}

export async function getProduct(slug: string): Promise<Product | null> {
  const path = `/catalog/products/${encodeURIComponent(slug)}`;
  const response = await fetch(apiUrl(path), { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Catalog API request failed (${response.status} ${response.statusText})`);
  }
  return response.json() as Promise<Product>;
}

export function getBanners(): Promise<HomeBanner[]> {
  return getJson<HomeBanner[]>("/catalog/banners");
}

export function getStoreSettings(): Promise<StoreSettings> {
  return getJson<StoreSettings>("/catalog/settings");
}
