import { Storefront } from "@/components/storefront";
import { getBanners, getCategories, getProducts } from "@/lib/catalog";

export default async function HomePage() {
  const [categories, products, banners] = await Promise.all([
    getCategories(),
    getProducts(),
    getBanners(),
  ]);
  return <Storefront categories={categories} products={products} banners={banners} />;
}
