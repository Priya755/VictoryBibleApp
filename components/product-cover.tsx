"use client";

import Image from "next/image";
import { useState } from "react";
import type { Product } from "@/lib/products";

export function ProductCover({
  product,
  className = "",
}: {
  product: Product;
  className?: string;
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
      {product.image && imageState !== "failed" && (
        <Image
          alt={`${product.name} cover`}
          className={`book-cover-image${imageState === "loaded" ? " is-visible" : ""}`}
          fill
          onError={() => setImageState("failed")}
          onLoad={() => setImageState("loaded")}
          sizes={isDetail ? "(max-width: 760px) 85vw, 360px" : "(max-width: 760px) 94px, 104px"}
          src={product.image}
          unoptimized
        />
      )}
    </div>
  );
}
