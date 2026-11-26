"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/products";
import { useStore } from "@/components/store-provider";
import { ProductCover } from "@/components/product-cover";

export function CartContent() {
  const { items, subtotal, removeItem, setQuantity } = useStore();

  if (!items.length) {
    return (
      <section className="cart-empty">
        <span className="empty-cart-icon">♡</span>
        <h1>Your basket is waiting</h1>
        <p>Find something meaningful to read, share, or gift.</p>
        <Link className="primary-button" href="/bibles">Explore the Store <span>→</span></Link>
      </section>
    );
  }

  return (
    <section className="cart-layout content-width">
      <div className="cart-items">
        <div className="cart-title-row"><h1>Your Shopping Basket</h1><span>{items.length} {items.length === 1 ? "item" : "items"}</span></div>
        {items.map(({ product, quantity }) => (
          <article className="cart-item" key={product.id}>
            <ProductCover product={product} className="cart-book" />
            <div className="cart-item-info">
              <h2>{product.name}</h2><p>{formatPrice(product.price)}</p>
              <div className="quantity-control"><button aria-label={`Decrease ${product.name} quantity`} onClick={() => setQuantity(product.id, quantity - 1)}>−</button><span>{quantity}</span><button aria-label={`Increase ${product.name} quantity`} onClick={() => setQuantity(product.id, quantity + 1)}>+</button></div>
            </div>
            <strong className="line-total">{formatPrice(product.price * quantity)}</strong>
            <button className="remove-item" onClick={() => removeItem(product.id)}>Remove</button>
          </article>
        ))}
        <Link className="continue-shopping" href="/bibles">← Continue shopping</Link>
      </div>
      <aside className="order-summary">
        <h2>Order Summary</h2>
        <div><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
        <div><span>Delivery</span><strong className="free-delivery">Free</strong></div>
        <div className="summary-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
        <Link href="/checkout" className="checkout-button">Continue to checkout <span>→</span></Link>
        <p className="secure-note">🔒 Secure checkout</p>
      </aside>
    </section>
  );
}
