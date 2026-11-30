import { notFound } from "next/navigation";
import { ProductListing } from "@/components/product-listing";
import { getCategories, getProducts } from "@/lib/catalog";

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const [categories, categoryProducts] = await Promise.all([
    getCategories(),
    getProducts(slug),
  ]);
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  return (
    <main className="page-shell">
      <ProductListing
        initialProducts={categoryProducts}
        categories={categories}
        subcategories={category.subcategories.map(({ name }) => name)}
        title={category.name}
        showSubcategoryFilter={slug === "bibles"}
      />
    </main>
  );
}
