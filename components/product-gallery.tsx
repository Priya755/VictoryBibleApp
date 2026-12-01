"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { ProductCover } from "@/components/product-cover";
import type { Product } from "@/lib/products";

export function ProductGallery({ product, detail = false }: { product: Product; detail?: boolean }) {
  const [index, setIndex] = useState(0);
  const images = product.images?.length ? product.images.map((image) => image.url) : product.image ? [product.image] : [];
  const currentIndex = images.length ? index % images.length : 0;
  const imageUrl = images[currentIndex];
  const cover = (
    <ProductCover
      key={`${product.id}-${currentIndex}-${imageUrl ?? ""}`}
      product={product}
      className={detail ? "product-detail-cover" : ""}
      imageUrl={imageUrl}
      imageAlt={images.length > 1 ? `${product.name}, image ${currentIndex + 1} of ${images.length}` : undefined}
    />
  );

  return (
    <div className={`product-gallery${detail ? " product-detail-gallery" : ""}`}>
      {detail ? cover : (
        <Link
          aria-label={`View ${product.name} in a new tab`}
          className="product-card-cover-link"
          href={`/products/${product.id}`}
          rel="noopener noreferrer"
          target="_blank"
        >
          {cover}
        </Link>
      )}
      {images.length > 1 && <div className="product-gallery-controls">
        <button type="button" className="product-gallery-arrow" aria-label={`Previous image of ${product.name}`} onClick={() => setIndex((currentIndex + images.length - 1) % images.length)}><Icon name="left" /></button>
        <button type="button" className="product-gallery-arrow" aria-label={`Next image of ${product.name}`} onClick={() => setIndex((currentIndex + 1) % images.length)}><Icon name="right" /></button>
        <span className="sr-only" aria-live="polite">Image {currentIndex + 1} of {images.length}</span>
      </div>}
    </div>
  );
}
