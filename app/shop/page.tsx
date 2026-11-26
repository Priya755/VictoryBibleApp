import { ProductListing } from "@/components/product-listing";
import { products } from "@/lib/products";

export default function ShopPage() {
  return (
    <main className="page-shell">
      <ProductListing
        initialProducts={products}
        title="All Books & Gifts"
        showCategoryFilter
        showSubcategoryFilter
      />
    </main>
  );
}
