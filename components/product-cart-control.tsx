"use client";

import { useStore } from "@/components/store-provider";
import type { Product } from "@/lib/products";
import { Icon } from "@/components/icons";

export function ProductCartControl({
  product,
  detail = false,
}: {
  product: Product;
  detail?: boolean;
}) {
  const { items, addItem, setQuantity } = useStore();
  const quantity = items.find((item) => item.product.id === product.id)?.quantity ?? 0;

  if (quantity === 0) {
    return (
      <button
        className={`add-button${detail ? " detail-add-button" : ""}`}
        onClick={() => addItem(product)}
        type="button"
      >
        <Icon name="cart" /> Add to Cart
      </button>
    );
  }

  return (
    <div
      className={`quantity-control product-quantity-control${detail ? " detail-quantity-control" : ""}`}
      aria-label={`${product.name} quantity`}
    >
      <button
        aria-label={`Decrease ${product.name} quantity`}
        onClick={() => setQuantity(product.id, quantity - 1)}
        type="button"
      >
        <Icon name="minus" />
      </button>
      <span aria-live="polite" aria-atomic="true">{quantity}</span>
      <button
        aria-label={`Increase ${product.name} quantity`}
        onClick={() => addItem(product)}
        type="button"
      >
        <Icon name="plus" />
      </button>
    </div>
  );
}
