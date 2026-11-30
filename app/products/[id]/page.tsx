import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCartControl } from "@/components/product-cart-control";
import { ProductCard } from "@/components/product-card";
import { ProductCover } from "@/components/product-cover";
import { getCategories, getProduct, getProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/products";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories, products] = await Promise.all([
    getProduct(id),
    getCategories(),
    getProducts(),
  ]);
  if (!product) notFound();

  const category = categories.find((item) => item.slug === product.category);
  const relatedProducts = products
    .filter((item) => item.id !== product.id && item.category === product.category);
  const recommendations = [
    ...relatedProducts,
    ...products.filter(
      (item) =>
        item.id !== product.id &&
        item.featured &&
        !relatedProducts.some((related) => related.id === item.id),
    ),
  ].slice(0, 5);

  return (
    <main className="page-shell">
      <div className="product-detail-page content-width">
        <p className="product-detail-breadcrumb">
          <Link href="/">Home</Link><span>/</span>
          {category && <><Link href={`/${category.slug}`}>{category.name}</Link><span>/</span></>}
          {product.name}
        </p>
        <section className="product-detail">
          <div className="product-detail-image-wrap">
            <ProductCover product={product} className="product-detail-cover" />
          </div>
          <div className="product-detail-info">
            {category && <p className="collection-eyebrow">{category.name}</p>}
            <h1>{product.name}</h1>
            <p className="product-detail-subtitle">{product.subtitle}</p>
            <p className="product-detail-price">{formatPrice(product.price)}</p>
            <p className="product-detail-description">
              A meaningful addition to your reading collection or a thoughtful gift to share.
            </p>
            <ProductCartControl product={product} detail />
          </div>
        </section>

        {recommendations.length > 0 && (
          <section className="related-products">
            <div className="section-heading">
              <h2>Similar Products</h2>
              <Link href={category ? `/${category.slug}` : "/shop"}>View All <span aria-hidden="true">→</span></Link>
            </div>
            <div className="product-grid">
              {recommendations.map((item) => <ProductCard key={item.id} product={item} />)}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
