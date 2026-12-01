"use client";

import Link from "next/link";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/products";
import { ProductCartControl } from "@/components/product-cart-control";
import { ProductGallery } from "@/components/product-gallery";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <ProductGallery product={product} />
      <h3>
        <Link href={`/products/${product.id}`} rel="noopener noreferrer" target="_blank">
          {product.name}
        </Link>
      </h3>
      <p className="product-price">{formatPrice(product.price)}</p>
      <ProductCartControl product={product} />
    </article>
  );
}
