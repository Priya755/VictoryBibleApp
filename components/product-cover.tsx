"use client";

import Image from "next/image";
import { useState } from "react";
import type { Product } from "@/lib/products";

export function ProductCover({
  product,
  className = "",
  imageUrl = product.image,
  imageAlt = `${product.name} cover`,
}: {
  product: Product;
  className?: string;
  imageUrl?: string;
  imageAlt?: string;
}) {
  const [imageState, setImageState] = useState<"loading" | "loaded" | "failed">("loading");
  const isDetail = className.includes("product-detail-cover");

  return (
    <div
      className={`book-art${imageState === "loaded" ? " has-image" : ""} ${className}`}
      style={{ "--book": product.cover, "--book-accent": product.coverAccent } as React.CSSProperties}
    >
      <div className="book-art-placeholder" aria-hidden="true">
        <div className="book-spine" />
        <div className="book-copy">
          <small>{product.subtitle}</small>
          <strong>{product.name}</strong>
          <span>✦</span>
          <em>VICTORY BIBLE STORE</em>
        </div>
      </div>
      {imageUrl && imageState !== "failed" && (
        <Image
          alt={imageAlt}
          className={`book-cover-image${imageState === "loaded" ? " is-visible" : ""}`}
          fill
          onError={() => setImageState("failed")}
          onLoad={() => setImageState("loaded")}
          sizes={isDetail ? "(max-width: 760px) 85vw, 360px" : "(max-width: 760px) 94px, 104px"}
          src={imageUrl}
          unoptimized
        />
      )}
      {imageUrl && imageState === "failed" && <span className="book-art-image-error" role="status">Image unavailable</span>}
    </div>
  );
}
