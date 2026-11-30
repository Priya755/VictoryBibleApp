import { ProductListing } from "@/components/product-listing";
import { getCategories, getProducts } from "@/lib/catalog";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const query = q.trim().toLocaleLowerCase();
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const results = products.filter((product) =>
    `${product.name} ${product.subtitle} ${product.category}`.toLocaleLowerCase().includes(query),
  );
  return (
    <div className="search-results">
      <p className="search-summary">{query ? `${results.length} results for “${q}”` : "Search our collection"}</p>
      {results.length ? (
        <main className="page-shell">
          <ProductListing initialProducts={results} categories={categories} title="Search Results" showCategoryFilter />
        </main>
      ) : <div className="empty-search"><h1>No books found</h1><p>Try another title or browse one of our collections.</p></div>}
    </div>
  );
}
