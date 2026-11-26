import { notFound } from "next/navigation";
import { ProductListing } from "@/components/product-listing";
import { categories, products } from "@/lib/products";

export function generateStaticParams() {
  return categories.map(({ slug }) => ({ category: slug }));
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  const categoryProducts = products.filter((product) => product.category === slug);
  return (
    <main className="page-shell">
      <ProductListing
        initialProducts={categoryProducts}
        title={category.name}
        showSubcategoryFilter={slug === "bibles"}
      />
    </main>
  );
}
