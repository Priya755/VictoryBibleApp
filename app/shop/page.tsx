import { ProductListing } from "@/components/product-listing";
import { getCategories, getProducts } from "@/lib/catalog";

export default async function ShopPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const bibleSubcategories = categories.find((category) => category.slug === "bibles")?.subcategories ?? [];
  return (
    <main className="page-shell">
      <ProductListing
        initialProducts={products}
        categories={categories}
        subcategories={bibleSubcategories.map(({ name }) => name)}
        title="All Books & Gifts"
        showCategoryFilter
        showSubcategoryFilter
      />
    </main>
  );
}
