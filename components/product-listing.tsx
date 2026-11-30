"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { formatPrice, type Product, type StoreCategory } from "@/lib/products";

type PriceFilter = "all" | "under-500" | "500-999" | "1000-plus";
type SortOrder = "featured" | "price-low" | "price-high" | "name";

export function ProductListing({
  initialProducts,
  categories,
  subcategories = [],
  title,
  showCategoryFilter = false,
  showSubcategoryFilter = false,
}: {
  initialProducts: Product[];
  categories: StoreCategory[];
  subcategories?: string[];
  title: string;
  showCategoryFilter?: boolean;
  showSubcategoryFilter?: boolean;
}) {
  const [category, setCategory] = useState("all");
  const [subcategory, setSubcategory] = useState("all");
  const [priceRange, setPriceRange] = useState<PriceFilter>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const showBindingFilter = showSubcategoryFilter && (!showCategoryFilter || category === "bibles");

  const visibleProducts = useMemo(() => {
    const filtered = initialProducts.filter((product) => {
      const matchesCategory = !showCategoryFilter || category === "all" || product.category === category;
      const matchesSubcategory = !showBindingFilter || subcategory === "all" || product.subcategory === subcategory;
      const matchesPrice =
        priceRange === "all" ||
        (priceRange === "under-500" && product.price < 500) ||
        (priceRange === "500-999" && product.price >= 500 && product.price <= 999) ||
        (priceRange === "1000-plus" && product.price >= 1000);
      return matchesCategory && matchesSubcategory && matchesPrice;
    });

    return filtered.sort((a, b) => {
      if (sortOrder === "price-low") return a.price - b.price;
      if (sortOrder === "price-high") return b.price - a.price;
      if (sortOrder === "name") return a.name.localeCompare(b.name);
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [category, initialProducts, priceRange, showCategoryFilter, showBindingFilter, sortOrder, subcategory]);

  return (
    <section className="collection-page content-width">
      <div className="collection-intro">
        <p className="collection-breadcrumb"><Link href="/">Home</Link><span>/</span>{title}</p>
        <div className="collection-title-row">
          <div>
            <p className="collection-eyebrow">BOOKS. FAITH. HOPE.</p>
            <h1>{title}</h1>
            <p className="collection-description">Find something meaningful to read, share, or gift.</p>
          </div>
          <span className="collection-count">{visibleProducts.length} {visibleProducts.length === 1 ? "item" : "items"}</span>
        </div>
      </div>

      <section className="collection-toolbar" aria-label="Filter and sort products">
        <div className="filter-label"><span>Filter</span><small>{visibleProducts.length} results</small></div>
        <div className="filter-controls">
          {showCategoryFilter && (
            <label>
              <span>Category</span>
              <select value={category} onChange={(event) => { setCategory(event.target.value); setSubcategory("all"); }}>
                <option value="all">All categories</option>
                {categories.map((item) => <option value={item.slug} key={item.slug}>{item.name}</option>)}
              </select>
            </label>
          )}
          {showBindingFilter && (
            <label>
              <span>Subcategory</span>
              <select value={subcategory} onChange={(event) => setSubcategory(event.target.value)}>
                <option value="all">All subcategories</option>
                {subcategories.map((item) => <option value={item} key={item}>{item}</option>)}
              </select>
            </label>
          )}
          <label>
            <span>Price</span>
            <select value={priceRange} onChange={(event) => setPriceRange(event.target.value as PriceFilter)}>
              <option value="all">Any price</option>
              <option value="under-500">Under {formatPrice(500)}</option>
              <option value="500-999">{formatPrice(500)} – {formatPrice(999)}</option>
              <option value="1000-plus">{formatPrice(1000)} and above</option>
            </select>
          </label>
          <label>
            <span>Sort by</span>
            <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as SortOrder)}>
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </label>
        </div>
      </section>

      {visibleProducts.length ? (
        <div className="collection-product-grid">
          {visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="collection-empty">
          <h2>No products match these filters</h2>
          <p>Try adjusting your filters.</p>
          <button onClick={() => { setCategory("all"); setSubcategory("all"); setPriceRange("all"); }}>Clear filters</button>
        </div>
      )}
    </section>
  );
}
